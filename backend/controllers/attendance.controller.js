import prisma from "../config/db.config.js";
import { ApiResponse } from "../utils/apiResponse.js";
import { ApiError } from "../utils/error.js";

// A semester of classes is a few KB in the app's compact format; this cap
// keeps one user from filling the database.
const MAX_BACKUP_CHARS = 200_000;

/**
 * GET /api/attendance/backup
 * The latest attendance backup, or null when the user has none.
 */
export const getAttendanceBackup = async (req, res, next) => {
  try {
    const backup = await prisma.attendanceBackup.findUnique({
      where: { userId: req.user.id },
      select: { data: true, version: true, clientUpdatedAt: true },
    });
    res.status(200).json(new ApiResponse(200, {
      backup: backup && {
        data: backup.data,
        version: backup.version,
        updatedAt: backup.clientUpdatedAt,
      },
    }, "Attendance backup fetched successfully"));
  } catch (error) {
    next(new ApiError(500, error.message || "Error fetching attendance backup"));
  }
};

/**
 * PUT /api/attendance/backup  { data, version, updatedAt }
 * Replaces the backup. An older copy than the stored one is ignored, so a
 * phone that was offline cannot overwrite newer changes made elsewhere.
 */
export const putAttendanceBackup = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { data, version = 1, updatedAt } = req.body ?? {};

    if (typeof data !== "string" || data.length === 0) {
      return next(new ApiError(400, "Backup data is required"));
    }
    if (data.length > MAX_BACKUP_CHARS) {
      return next(new ApiError(413, "Backup is too large"));
    }
    try {
      JSON.parse(data);
    } catch {
      return next(new ApiError(400, "Backup data must be JSON"));
    }
    const clientUpdatedAt = new Date(updatedAt);
    if (Number.isNaN(clientUpdatedAt.getTime())) {
      return next(new ApiError(400, "updatedAt must be a date"));
    }
    const v = Number.isInteger(version) && version > 0 ? version : 1;

    const existing = await prisma.attendanceBackup.findUnique({
      where: { userId },
      select: { clientUpdatedAt: true },
    });
    const stale = existing && existing.clientUpdatedAt > clientUpdatedAt;
    if (!stale) {
      await prisma.attendanceBackup.upsert({
        where: { userId },
        create: { userId, data, version: v, clientUpdatedAt },
        update: { data, version: v, clientUpdatedAt },
      });
    }

    res.status(200).json(new ApiResponse(200, {
      saved: !stale,
      updatedAt: stale ? existing.clientUpdatedAt : clientUpdatedAt,
    }, stale ? "A newer backup is already stored" : "Attendance backup saved"));
  } catch (error) {
    next(new ApiError(500, error.message || "Error saving attendance backup"));
  }
};

/**
 * DELETE /api/attendance/backup
 */
export const deleteAttendanceBackup = async (req, res, next) => {
  try {
    await prisma.attendanceBackup.deleteMany({ where: { userId: req.user.id } });
    res.status(200).json(new ApiResponse(200, null, "Attendance backup deleted"));
  } catch (error) {
    next(new ApiError(500, error.message || "Error deleting attendance backup"));
  }
};
