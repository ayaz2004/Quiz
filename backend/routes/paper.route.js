import express from "express";
import {
  getDepartment,
  getProgramme,
  getSubjectPapers,
  listFaculties,
  listProgrammes,
  listUniversities,
  openPaperFile,
  requirePapersOn,
} from "../controllers/paper.controller.js";
import {
  createDepartment,
  createExamType,
  createFaculty,
  createPaper,
  createProgramme,
  createSubject,
  createUniversity,
  getCatalogue,
  listPapers,
  replacePaperFile,
  updateDepartment,
  updateExamType,
  updateFaculty,
  updatePaper,
  updateProgramme,
  updateSubject,
  updateUniversity,
} from "../controllers/adminPaper.controller.js";
import { receivePaperFile } from "../services/papers.js";
import { optionalAuth } from "../middlewares/optionalAuth.js";
import { verifyToken } from "../middlewares/verifyUser.js";
import { verifyAdmin } from "../middlewares/verifyAdmin.js";
import { generalLimiter } from "../middlewares/rateLimiter.js";

// Students: read only.
export const paperRouter = express.Router();
paperRouter.use(optionalAuth, generalLimiter, requirePapersOn);
paperRouter.get("/universities", listUniversities);
paperRouter.get("/files/:id", openPaperFile);
paperRouter.get("/departments/:id", getDepartment);
paperRouter.get("/programmes/:id", getProgramme);
paperRouter.get("/programmes/:id/subjects/:subjectId", getSubjectPapers);
paperRouter.get("/:university/faculties", listFaculties);
paperRouter.get("/:university/programmes", listProgrammes);

// Admins: catalogue setup and papers. The role is checked here, not only by
// hiding buttons.
export const adminPaperRouter = express.Router();
adminPaperRouter.use("/papers", verifyToken, verifyAdmin);
adminPaperRouter.get("/papers/catalogue", getCatalogue);
adminPaperRouter.post("/papers/universities", createUniversity);
adminPaperRouter.put("/papers/universities/:id", updateUniversity);
adminPaperRouter.post("/papers/faculties", createFaculty);
adminPaperRouter.put("/papers/faculties/:id", updateFaculty);
adminPaperRouter.post("/papers/departments", createDepartment);
adminPaperRouter.put("/papers/departments/:id", updateDepartment);
adminPaperRouter.post("/papers/programmes", createProgramme);
adminPaperRouter.put("/papers/programmes/:id", updateProgramme);
adminPaperRouter.post("/papers/subjects", createSubject);
adminPaperRouter.put("/papers/subjects/:id", updateSubject);
adminPaperRouter.post("/papers/exam-types", createExamType);
adminPaperRouter.put("/papers/exam-types/:id", updateExamType);
adminPaperRouter.get("/papers", listPapers);
adminPaperRouter.post("/papers", receivePaperFile, createPaper);
adminPaperRouter.put("/papers/:id", updatePaper);
adminPaperRouter.put("/papers/:id/file", receivePaperFile, replacePaperFile);
