import prisma from "../config/db.config.js";
import { ApiResponse } from "../utils/apiResponse.js";
import { ApiError } from "../utils/error.js";
import { loadCourses } from "../services/practiceQuestions.js";
import { universityFromTitle } from "../utils/course.js";

// Same names as the QuizCutoff category columns
export const CUTOFF_CATEGORIES = [
  "general", "muslim", "muslimObcSt", "muslimWomen", "jk", "km",
  "pwd", "pwdLocomoter", "pwdBlindVision", "pwdHearing", "jamiaInternal",
];

export const STUDENT_UNIVERSITIES = ["JMI", "AMU"];

/** Include this when reading a StudyProfile, for the names in toStudentType. */
export const studyProfileInclude = {
  programme: { select: { name: true, department: { select: { id: true, name: true } } } },
  department: { select: { name: true } },
};

/**
 * The student type as the app and website use it, or null when the user has
 * not chosen one yet. Needs the row read with studyProfileInclude.
 */
export const toStudentType = (p) => {
  if (!p?.studentType) return null;
  const enrolled = p.studentType !== "aspirant";
  const department = p.programme?.department
    ?? (p.departmentId ? { id: p.departmentId, name: p.department?.name ?? null } : null);
  return {
    preparing: p.studentType !== "student",
    enrolled,
    university: enrolled ? p.university : null,
    departmentId: enrolled ? department?.id ?? null : null,
    departmentName: enrolled ? department?.name ?? null : null,
    programmeId: enrolled ? p.programmeId : null,
    programmeName: enrolled ? p.programme?.name ?? null : null,
    year: enrolled ? p.yearOfStudy : null,
  };
};

export const toStudyProfile = (p) => p && ({
  targetCourseKey: p.targetCourseKey,
  targetCourseName: p.targetCourseName,
  targetUniversity: p.targetCourseName ? universityFromTitle(p.targetCourseName) : null,
  category: p.category,
  dailyGoal: p.dailyGoal,
  examDate: p.examDate,
  studentType: toStudentType(p),
});

const optId = (v) => {
  if (v === null || v === undefined || v === "") return null;
  const n = Number(v);
  return Number.isInteger(n) && n > 0 ? n : NaN;
};

/**
 * Checks a `studentType` body and turns it into StudyProfile columns.
 * Programme and department names come from the database, not the client.
 * Returns { data } or { error }.
 */
export const studentTypeData = async (t) => {
  const cleared = { studentType: null, university: null, departmentId: null, programmeId: null, yearOfStudy: null };
  if (t === null) return { data: cleared };
  if (typeof t !== "object" || Array.isArray(t)) return { error: "Invalid studentType" };
  const preparing = t.preparing === true;
  const enrolled = t.enrolled === true;
  if (!preparing && !enrolled) return { error: "Choose preparing, enrolled or both" };

  const data = { ...cleared, studentType: preparing && enrolled ? "both" : enrolled ? "student" : "aspirant" };
  if (!enrolled) return { data };

  const university = typeof t.university === "string" ? t.university.toUpperCase() : null;
  if (!STUDENT_UNIVERSITIES.includes(university)) return { error: "university must be JMI or AMU" };
  data.university = university;

  if (t.year !== undefined && t.year !== null) {
    const year = Number(t.year);
    if (!Number.isInteger(year) || year < 1 || year > 6) return { error: "year must be from 1 to 6" };
    data.yearOfStudy = year;
  }

  const programmeId = optId(t.programmeId);
  const departmentId = optId(t.departmentId);
  if (Number.isNaN(programmeId) || Number.isNaN(departmentId)) return { error: "Invalid programme or department" };

  // A programme implies its department, so only one of the two is stored.
  if (programmeId) {
    const programme = await prisma.programme.findUnique({
      where: { id: programmeId },
      select: { id: true, university: { select: { code: true } } },
    });
    if (!programme || programme.university.code.toUpperCase() !== university) {
      return { error: "Unknown programme" };
    }
    data.programmeId = programme.id;
  } else if (departmentId) {
    const department = await prisma.department.findUnique({
      where: { id: departmentId },
      select: { id: true, faculty: { select: { university: { select: { code: true } } } } },
    });
    if (!department || department.faculty.university.code.toUpperCase() !== university) {
      return { error: "Unknown department" };
    }
    data.departmentId = department.id;
  }
  return { data };
};

/**
 * GET /api/study-profile
 */
export const getStudyProfile = async (req, res, next) => {
  try {
    const profile = await prisma.studyProfile.findUnique({
      where: { userId: req.user.id },
      include: studyProfileInclude,
    });
    res.status(200).json(new ApiResponse(200, { profile: toStudyProfile(profile) }, "Study profile fetched"));
  } catch (error) {
    next(new ApiError(500, error.message || "Error fetching study profile"));
  }
};

/**
 * PUT /api/study-profile
 * Body: any subset of { targetCourseKey, category, dailyGoal, examDate, studentType }.
 * targetCourseName is always derived from the course key.
 * studentType: { preparing, enrolled, university, departmentId, programmeId, year },
 * or null to clear it.
 */
export const updateStudyProfile = async (req, res, next) => {
  try {
    const body = req.body || {};
    const data = {};

    if (body.targetCourseKey !== undefined) {
      if (body.targetCourseKey === null || body.targetCourseKey === "") {
        data.targetCourseKey = null;
        data.targetCourseName = null;
      } else {
        const course = (await loadCourses()).get(String(body.targetCourseKey));
        if (!course) return next(new ApiError(400, "Unknown target course"));
        data.targetCourseKey = course.key;
        data.targetCourseName = course.name;
      }
    }

    if (body.category !== undefined) {
      if (body.category !== null && !CUTOFF_CATEGORIES.includes(body.category)) {
        return next(new ApiError(400, "Invalid category"));
      }
      data.category = body.category;
    }

    if (body.dailyGoal !== undefined) {
      const goal = Number(body.dailyGoal);
      if (!Number.isInteger(goal) || goal < 5 || goal > 100) {
        return next(new ApiError(400, "dailyGoal must be an integer from 5 to 100"));
      }
      data.dailyGoal = goal;
    }

    if (body.examDate !== undefined) {
      if (body.examDate === null) {
        data.examDate = null;
      } else {
        const date = new Date(body.examDate);
        if (typeof body.examDate !== "string" || Number.isNaN(date.getTime())) {
          return next(new ApiError(400, "Invalid examDate"));
        }
        data.examDate = date;
      }
    }

    if (body.studentType !== undefined) {
      const result = await studentTypeData(body.studentType);
      if (result.error) return next(new ApiError(400, result.error));
      Object.assign(data, result.data);
    }

    const profile = await prisma.studyProfile.upsert({
      where: { userId: req.user.id },
      create: { userId: req.user.id, ...data },
      update: data,
      include: studyProfileInclude,
    });

    res.status(200).json(new ApiResponse(200, { profile: toStudyProfile(profile) }, "Study profile saved"));
  } catch (error) {
    next(new ApiError(500, error.message || "Error saving study profile"));
  }
};
