import express from "express";
import {
  adminListPlaces,
  createPlace,
  deletePlace,
  getCampusMap,
  listCampuses,
  listPlaces,
  updatePlace,
} from "../controllers/campus.controller.js";
import { verifyToken } from "../middlewares/verifyUser.js";
import { verifyAdmin } from "../middlewares/verifyAdmin.js";
import { generalLimiter } from "../middlewares/rateLimiter.js";

// Public: the campus map and its places.
export const campusRouter = express.Router();
campusRouter.get("/", generalLimiter, listCampuses);
campusRouter.get("/:campus/map", generalLimiter, getCampusMap);
campusRouter.get("/:campus/places", generalLimiter, listPlaces);

// Admin: add and fix places.
export const adminCampusRouter = express.Router();
adminCampusRouter.use(["/campus", "/campus-places"], verifyToken, verifyAdmin);
adminCampusRouter.get("/campus/:campus/places", adminListPlaces);
adminCampusRouter.post("/campus/:campus/places", createPlace);
adminCampusRouter.put("/campus-places/:id", updatePlace);
adminCampusRouter.delete("/campus-places/:id", deletePlace);
