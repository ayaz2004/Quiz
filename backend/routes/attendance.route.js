import express from "express";
import {
  deleteAttendanceBackup,
  getAttendanceBackup,
  putAttendanceBackup,
} from "../controllers/attendance.controller.js";
import { verifyToken } from "../middlewares/verifyUser.js";
import { generalLimiter } from "../middlewares/rateLimiter.js";

const router = express.Router();

router.get("/backup", verifyToken, generalLimiter, getAttendanceBackup);
router.put("/backup", verifyToken, generalLimiter, putAttendanceBackup);
router.delete("/backup", verifyToken, generalLimiter, deleteAttendanceBackup);

export default router;
