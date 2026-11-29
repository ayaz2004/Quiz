import express from "express";
import { getAppHome } from "../controllers/appHome.controller.js";
import { getAppConfig } from "../controllers/featureFlag.controller.js";
import { verifyToken } from "../middlewares/verifyUser.js";
import { generalLimiter } from "../middlewares/rateLimiter.js";

const router = express.Router();

router.get("/home", verifyToken, generalLimiter, getAppHome);
// Which features are switched on. Public: the website reads it too.
router.get("/config", generalLimiter, getAppConfig);

export default router;
