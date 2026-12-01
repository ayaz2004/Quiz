import prisma from "../config/db.config.js";
import { ApiResponse } from "../utils/apiResponse.js";
import { ApiError } from "../utils/error.js";
import { CAMPUSES, PLACE_CATEGORIES, campusMap, toPlace } from "../services/campus.js";

const campusKey = (req) => (CAMPUSES[req.params.campus] ? req.params.campus : null);

/**
 * GET /api/campus
 * Campuses that have a map, with the version of their outline file so the
 * app downloads it again only when it changes.
 */
export const listCampuses = async (req, res, next) => {
  try {
    const counts = await prisma.campusPlace.groupBy({
      by: ["campus"],
      where: { isActive: true },
      _count: true,
    });
    const count = new Map(counts.map((c) => [c.campus, c._count]));
    const campuses = Object.entries(CAMPUSES)
      .map(([key, c]) => ({ key, ...c, map: campusMap(key) }))
      .filter((c) => c.map)
      .map(({ key, name, university, map }) => ({
        key,
        name,
        university,
        mapVersion: map.builtAt,
        placeCount: count.get(key) ?? 0,
      }));
    res.status(200).json(new ApiResponse(200, { campuses, categories: PLACE_CATEGORIES }, "Campuses fetched"));
  } catch (error) {
    next(new ApiError(500, error.message || "Error fetching campuses"));
  }
};

/**
 * GET /api/campus/:campus/map
 * Boundary, buildings, paths and green spaces (© OpenStreetMap contributors).
 */
export const getCampusMap = async (req, res, next) => {
  const key = campusKey(req);
  const map = key && campusMap(key);
  if (!map) return next(new ApiError(404, "No map for this campus"));
  res.set("Cache-Control", "public, max-age=86400");
  res.status(200).json(new ApiResponse(200, map, "Campus map fetched"));
};

/**
 * GET /api/campus/:campus/places
 */
export const listPlaces = async (req, res, next) => {
  try {
    const key = campusKey(req);
    if (!key) return next(new ApiError(404, "Unknown campus"));
    const places = await prisma.campusPlace.findMany({
      where: { campus: key, isActive: true },
      orderBy: { name: "asc" },
    });
    res.status(200).json(new ApiResponse(200, { places: places.map(toPlace) }, "Places fetched"));
  } catch (error) {
    next(new ApiError(500, error.message || "Error fetching places"));
  }
};

// ---- Admin -----------------------------------------------------------------

/** Validated place fields from a request body, or an error message. */
const readPlace = (body, campus) => {
  const name = typeof body.name === "string" ? body.name.trim() : "";
  if (!name || name.length > 120) return { error: "Name is required (up to 120 characters)" };
  if (!PLACE_CATEGORIES.includes(body.category)) return { error: "Unknown category" };
  const lat = Number(body.lat);
  const lng = Number(body.lng);
  const map = campusMap(campus);
  const [s, w, n, e] = map?.bounds ?? [-90, -180, 90, 180];
  const margin = 0.005;
  if (!(lat >= s - margin && lat <= n + margin && lng >= w - margin && lng <= e + margin)) {
    return { error: "The location is not on this campus" };
  }
  const aliases = Array.isArray(body.aliases)
    ? [...new Set(body.aliases.map((a) => String(a).trim()).filter(Boolean))].slice(0, 10)
    : [];
  const note = typeof body.note === "string" && body.note.trim() ? body.note.trim().slice(0, 300) : null;
  return {
    data: {
      name,
      aliases,
      category: body.category,
      lat,
      lng,
      note,
      isActive: body.isActive !== false,
    },
  };
};

/**
 * GET /api/admin/campus/:campus/places  (hidden places included)
 */
export const adminListPlaces = async (req, res, next) => {
  try {
    const key = campusKey(req);
    if (!key) return next(new ApiError(404, "Unknown campus"));
    const places = await prisma.campusPlace.findMany({
      where: { campus: key },
      orderBy: [{ category: "asc" }, { name: "asc" }],
    });
    res.status(200).json(new ApiResponse(200, {
      places: places.map((p) => ({ ...toPlace(p), isActive: p.isActive })),
      categories: PLACE_CATEGORIES,
    }, "Places fetched"));
  } catch (error) {
    next(new ApiError(500, error.message || "Error fetching places"));
  }
};

/**
 * POST /api/admin/campus/:campus/places
 */
export const createPlace = async (req, res, next) => {
  try {
    const key = campusKey(req);
    if (!key) return next(new ApiError(404, "Unknown campus"));
    const { data, error } = readPlace(req.body ?? {}, key);
    if (error) return next(new ApiError(400, error));
    const place = await prisma.campusPlace.create({ data: { ...data, campus: key } });
    res.status(201).json(new ApiResponse(201, { place: toPlace(place) }, "Place added"));
  } catch (error) {
    if (error.code === "P2002") return next(new ApiError(409, "A place with this name already exists"));
    next(new ApiError(500, error.message || "Error adding place"));
  }
};

/**
 * PUT /api/admin/campus-places/:id
 */
export const updatePlace = async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const existing = Number.isInteger(id) ? await prisma.campusPlace.findUnique({ where: { id } }) : null;
    if (!existing) return next(new ApiError(404, "Place not found"));
    const { data, error } = readPlace(req.body ?? {}, existing.campus);
    if (error) return next(new ApiError(400, error));
    const place = await prisma.campusPlace.update({ where: { id }, data });
    res.status(200).json(new ApiResponse(200, { place: toPlace(place) }, "Place updated"));
  } catch (error) {
    if (error.code === "P2002") return next(new ApiError(409, "A place with this name already exists"));
    next(new ApiError(500, error.message || "Error updating place"));
  }
};

/**
 * DELETE /api/admin/campus-places/:id
 */
export const deletePlace = async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) return next(new ApiError(400, "Invalid place ID"));
    await prisma.campusPlace.deleteMany({ where: { id } });
    res.status(200).json(new ApiResponse(200, null, "Place deleted"));
  } catch (error) {
    next(new ApiError(500, error.message || "Error deleting place"));
  }
};
