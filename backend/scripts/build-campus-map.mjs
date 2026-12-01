// Builds the campus map files the app draws (building outlines, paths,
// green spaces and the campus boundary) from OpenStreetMap.
//
//   node scripts/build-campus-map.mjs jmi            # fetch from Overpass
//   node scripts/build-campus-map.mjs jmi raw.json   # use a saved Overpass answer
//
// Writes data/campus/<key>.json. Map data © OpenStreetMap contributors (ODbL):
// the app shows that credit on the map.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const outDir = path.resolve(here, "../data/campus");

// One entry per campus. `boundary` is the OSM objects that outline it;
// `bbox` (south, west, north, east) must cover all of them.
export const CAMPUSES = {
  jmi: {
    name: "Jamia Millia Islamia",
    boundary: ["relation/3695425", "way/278041499"],
    bbox: [28.554, 77.277, 28.5675, 77.2915],
  },
};

const MIRRORS = [
  "https://overpass-api.de/api/interpreter",
  "https://maps.mail.ru/osm/tools/overpass/api/interpreter",
  "https://overpass.kumi.systems/api/interpreter",
];

const query = ({ boundary, bbox }) => {
  const b = bbox.join(",");
  const ids = boundary.map((ref) => {
    const [type, id] = ref.split("/");
    return `${type}(${id});`;
  });
  return `[out:json][timeout:120];
(${ids.join("")}
way["building"](${b});
way["highway"](${b});
way["leisure"](${b});
way["landuse"~"grass|recreation_ground"](${b});
);
out geom;`;
};

const fetchOsm = async (campus) => {
  for (const url of MIRRORS) {
    try {
      const res = await fetch(url, {
        method: "POST",
        headers: { "User-Agent": "unistia-campus-map/1.0", "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams({ data: query(campus) }),
      });
      const text = await res.text();
      if (text.startsWith("{")) return JSON.parse(text);
      console.warn(`${url}: busy, trying the next mirror`);
    } catch (e) {
      console.warn(`${url}: ${e.message}`);
    }
  }
  throw new Error("Every Overpass mirror failed; try again later");
};

const round = (n) => Math.round(n * 1e6) / 1e6;
const pt = (g) => [round(g.lat), round(g.lon)];
const same = (a, b) => a[0] === b[0] && a[1] === b[1];

/** Joins way pieces end to end into closed rings. */
const assembleRings = (pieces) => {
  const left = pieces.map((p) => [...p]);
  const rings = [];
  while (left.length) {
    let ring = left.shift();
    let grown = true;
    while (!same(ring[0], ring[ring.length - 1]) && grown) {
      grown = false;
      for (let i = 0; i < left.length; i++) {
        const p = left[i];
        const end = ring[ring.length - 1];
        if (same(p[0], end)) ring = ring.concat(p.slice(1));
        else if (same(p[p.length - 1], end)) ring = ring.concat([...p].reverse().slice(1));
        else continue;
        left.splice(i, 1);
        grown = true;
        break;
      }
    }
    if (ring.length > 3) rings.push(ring);
  }
  return rings;
};

const inRing = ([y, x], ring) => {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [yi, xi] = ring[i];
    const [yj, xj] = ring[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
};

const centroid = (pts) => [
  pts.reduce((s, p) => s + p[0], 0) / pts.length,
  pts.reduce((s, p) => s + p[1], 0) / pts.length,
];

/** Drops points closer than ~1 m to the last kept one. */
const thin = (pts) => {
  const out = [pts[0]];
  for (const p of pts.slice(1)) {
    const q = out[out.length - 1];
    if (Math.abs(p[0] - q[0]) > 0.00001 || Math.abs(p[1] - q[1]) > 0.00001) out.push(p);
  }
  if (out.length > 1 && !same(out[out.length - 1], pts[pts.length - 1])) out.push(pts[pts.length - 1]);
  return out;
};

const ROAD = new Set(["primary", "secondary", "tertiary", "residential", "service", "unclassified", "living_street"]);
const PATH = new Set(["footway", "path", "pedestrian", "steps", "cycleway", "track"]);

const build = (key, campus, osm) => {
  const els = osm.elements;
  const boundaryRefs = new Set(campus.boundary);
  const rings = [];
  for (const e of els) {
    if (!boundaryRefs.has(`${e.type}/${e.id}`)) continue;
    if (e.type === "way") rings.push(...assembleRings([e.geometry.map(pt)]));
    else {
      const outer = e.members.filter((m) => m.type === "way" && m.role !== "inner" && m.geometry);
      rings.push(...assembleRings(outer.map((m) => m.geometry.map(pt))));
    }
  }
  if (!rings.length) throw new Error("No campus boundary found");
  const onCampus = (pts) => rings.some((r) => inRing(centroid(pts), r));

  const buildings = [];
  const paths = [];
  const green = [];
  for (const e of els) {
    if (e.type !== "way" || !e.geometry || boundaryRefs.has(`way/${e.id}`)) continue;
    const t = e.tags || {};
    const pts = thin(e.geometry.map(pt));
    if (pts.length < 2 || !onCampus(pts)) continue;
    if (t.building) {
      buildings.push(t.name ? { n: t.name.trim(), p: pts } : { p: pts });
    } else if (t.highway && (ROAD.has(t.highway) || PATH.has(t.highway))) {
      paths.push({ k: ROAD.has(t.highway) ? "road" : "path", p: pts });
    } else if (t.leisure || t.landuse) {
      const k = ["pitch", "sports_centre", "stadium", "track"].includes(t.leisure) ? "sports" : "garden";
      green.push(t.name ? { k, n: t.name.trim(), p: pts } : { k, p: pts });
    }
  }

  const all = rings.flat();
  const lats = all.map((p) => p[0]);
  const lngs = all.map((p) => p[1]);
  const bounds = [Math.min(...lats), Math.min(...lngs), Math.max(...lats), Math.max(...lngs)].map(round);
  return {
    key,
    name: campus.name,
    attribution: "© OpenStreetMap contributors",
    builtAt: new Date().toISOString().slice(0, 10),
    bounds,
    center: [round((bounds[0] + bounds[2]) / 2), round((bounds[1] + bounds[3]) / 2)],
    boundary: rings.map(thin),
    green,
    paths,
    buildings,
  };
};

const [key, input] = process.argv.slice(2);
const campus = CAMPUSES[key];
if (!campus) {
  console.error(`Usage: node scripts/build-campus-map.mjs <${Object.keys(CAMPUSES).join("|")}> [overpass.json]`);
  process.exit(1);
}
const osm = input ? JSON.parse(fs.readFileSync(input, "utf8")) : await fetchOsm(campus);
const map = build(key, campus, osm);
fs.mkdirSync(outDir, { recursive: true });
const file = path.join(outDir, `${key}.json`);
fs.writeFileSync(file, JSON.stringify(map));
console.log(
  `${file}: ${map.buildings.length} buildings, ${map.paths.length} paths, ${map.green.length} green areas, ` +
    `${map.boundary.length} boundary rings, ${(fs.statSync(file).size / 1024).toFixed(0)} KB`
);
