import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const dataDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../data/campus");

// Campuses with a map. The outline file is built by
// scripts/build-campus-map.mjs; add AMU there and here.
export const CAMPUSES = {
  jmi: { name: "Jamia Millia Islamia", university: "JMI" },
};

// What a place can be. The app picks an icon and colour per category.
export const PLACE_CATEGORIES = [
  "academic",
  "library",
  "office",
  "residence",
  "food",
  "sports",
  "hall",
  "bank",
  "prayer",
  "gate",
  "health",
  "transport",
  "other",
];

const maps = new Map();

/** The campus outline file, read once. Null for an unknown campus. */
export const campusMap = (key) => {
  if (!CAMPUSES[key]) return null;
  if (!maps.has(key)) {
    const file = path.join(dataDir, `${key}.json`);
    maps.set(key, fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, "utf8")) : null);
  }
  return maps.get(key);
};

export const toPlace = (p) => ({
  id: p.id,
  name: p.name,
  aliases: p.aliases,
  category: p.category,
  lat: p.lat,
  lng: p.lng,
  note: p.note,
});
