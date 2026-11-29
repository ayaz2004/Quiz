import { ApiResponse } from "../utils/apiResponse.js";
import { ApiError } from "../utils/error.js";
import { FLAGS, listFlags, loadFlags, setFlag } from "../services/featureFlags.js";

/**
 * GET /api/app/config
 * Which features are switched on, for the app and the website.
 */
export const getAppConfig = async (req, res, next) => {
  try {
    res.status(200).json(new ApiResponse(200, { features: await loadFlags() }, "App config fetched"));
  } catch (error) {
    next(new ApiError(500, error.message || "Error fetching app config"));
  }
};

/**
 * GET /api/admin/features
 */
export const listFeatureFlags = async (req, res, next) => {
  try {
    res.status(200).json(new ApiResponse(200, { features: await listFlags() }, "Features fetched"));
  } catch (error) {
    next(new ApiError(500, error.message || "Error fetching features"));
  }
};

/**
 * PUT /api/admin/features/:key  { enabled }
 */
export const updateFeatureFlag = async (req, res, next) => {
  try {
    const { key } = req.params;
    if (!FLAGS[key]) return next(new ApiError(404, "Unknown feature"));
    if (typeof req.body?.enabled !== "boolean") {
      return next(new ApiError(400, "enabled must be true or false"));
    }
    await setFlag(key, req.body.enabled);
    res.status(200).json(new ApiResponse(200, { features: await listFlags() }, "Feature updated"));
  } catch (error) {
    next(new ApiError(500, error.message || "Error updating feature"));
  }
};
