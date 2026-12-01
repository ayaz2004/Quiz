import prisma from "../config/db.config.js";
import { ApiResponse } from "../utils/apiResponse.js";
import { ApiError } from "../utils/error.js";
import { isEnabled } from "../services/featureFlags.js";
import { bySessionDesc, paperDeliveryUrl, toPublicPaper } from "../services/papers.js";

// Read-only routes for students. They browse Faculty -> Department ->
// Programme -> Semester -> Subject. Only published papers of active
// universities, faculties, departments, programmes and subjects are visible.

const visibleDepartment = { isActive: true, faculty: { isActive: true } };

const visibleProgramme = (id) =>
  prisma.programme.findFirst({
    where: { id, isActive: true, university: { isActive: true }, department: visibleDepartment },
    include: {
      university: { select: { code: true, name: true } },
      department: { include: { faculty: true } },
      examTypes: { include: { examType: true } },
    },
  });

const programmeOut = (p) => ({
  id: p.id,
  university: p.university?.code,
  name: p.name,
  department: p.department ? { id: p.department.id, name: p.department.name } : null,
  faculty: p.department?.faculty ? { id: p.department.faculty.id, name: p.department.faculty.name } : null,
  level: p.level,
  termType: p.termType,
  durationTerms: p.durationTerms,
});

const examTypesOf = (programme) =>
  programme.examTypes
    .map((pe) => pe.examType)
    .filter((e) => e.isActive)
    .sort((a, b) => a.displayOrder - b.displayOrder || a.label.localeCompare(b.label))
    .map((e) => ({ id: e.id, label: e.label }));

/** Turned off from the admin dashboard: nothing to show. */
export const requirePapersOn = async (req, res, next) => {
  if (req.user?.isAdmin === 1 || (await isEnabled("papers"))) return next();
  next(new ApiError(403, "Course papers are turned off"));
};

/**
 * GET /api/papers/files/:id[?download=1]
 * Sends the reader to the file. Admins can open unpublished papers too.
 */
export const openPaperFile = async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) return next(new ApiError(400, "Invalid paper ID"));
    const admin = req.user?.isAdmin === 1;
    const paper = await prisma.paper.findFirst({
      where: admin ? { id } : { id, status: "published", programme: { isActive: true, university: { isActive: true } } },
      select: { fileType: true, filePublicId: true },
    });
    if (!paper) return next(new ApiError(404, "Paper not found"));
    res.set("Cache-Control", "no-store");
    res.redirect(302, paperDeliveryUrl(paper, { download: req.query.download === "1" }));
  } catch (error) {
    next(new ApiError(500, error.message || "Error opening paper"));
  }
};

/**
 * GET /api/papers/universities
 */
export const listUniversities = async (req, res, next) => {
  try {
    const unis = await prisma.university.findMany({
      where: { isActive: true },
      select: { code: true, name: true, _count: { select: { programmes: { where: { isActive: true } } } } },
      orderBy: { name: "asc" },
    });
    res.status(200).json(new ApiResponse(200, {
      universities: unis.map((u) => ({ code: u.code, name: u.name, programmeCount: u._count.programmes })),
    }, "Universities fetched"));
  } catch (error) {
    next(new ApiError(500, error.message || "Error fetching universities"));
  }
};

const publishedCount = { _count: { select: { papers: { where: { status: "published" } } } } };

/**
 * GET /api/papers/:university/faculties
 * Every faculty with its departments, and how many programmes and papers
 * each department has.
 */
export const listFaculties = async (req, res, next) => {
  try {
    const university = await prisma.university.findFirst({
      where: { code: req.params.university, isActive: true },
    });
    if (!university) return next(new ApiError(404, "Unknown university"));
    const faculties = await prisma.faculty.findMany({
      where: { universityId: university.id, isActive: true },
      orderBy: [{ displayOrder: "asc" }, { name: "asc" }],
      include: {
        departments: {
          where: { isActive: true },
          orderBy: [{ displayOrder: "asc" }, { name: "asc" }],
          include: { programmes: { where: { isActive: true }, select: { id: true, ...publishedCount } } },
        },
      },
    });
    res.status(200).json(new ApiResponse(200, {
      university: { code: university.code, name: university.name },
      faculties: faculties.map((f) => ({
        id: f.id,
        name: f.name,
        departments: f.departments.map((d) => ({
          id: d.id,
          name: d.name,
          programmeCount: d.programmes.length,
          paperCount: d.programmes.reduce((n, p) => n + p._count.papers, 0),
        })),
      })),
    }, "Faculties fetched"));
  } catch (error) {
    next(new ApiError(500, error.message || "Error fetching faculties"));
  }
};

/**
 * GET /api/papers/departments/:id
 * A department and its programmes.
 */
export const getDepartment = async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) return next(new ApiError(400, "Invalid department ID"));
    const d = await prisma.department.findFirst({
      where: { id, ...visibleDepartment, faculty: { isActive: true, university: { isActive: true } } },
      include: {
        faculty: { include: { university: { select: { code: true, name: true } } } },
        programmes: {
          where: { isActive: true },
          include: { university: { select: { code: true } }, ...publishedCount },
          orderBy: [{ level: "desc" }, { name: "asc" }],
        },
      },
    });
    if (!d) return next(new ApiError(404, "Department not found"));
    res.status(200).json(new ApiResponse(200, {
      university: d.faculty.university,
      faculty: { id: d.faculty.id, name: d.faculty.name },
      department: { id: d.id, name: d.name },
      programmes: d.programmes.map((p) => ({
        ...programmeOut({ ...p, department: { ...d, faculty: d.faculty } }),
        paperCount: p._count.papers,
      })),
    }, "Department fetched"));
  } catch (error) {
    next(new ApiError(500, error.message || "Error fetching department"));
  }
};

/**
 * GET /api/papers/:university/programmes
 */
export const listProgrammes = async (req, res, next) => {
  try {
    const university = await prisma.university.findFirst({
      where: { code: req.params.university, isActive: true },
    });
    if (!university) return next(new ApiError(404, "Unknown university"));
    const programmes = await prisma.programme.findMany({
      where: { universityId: university.id, isActive: true, department: visibleDepartment },
      include: {
        ...publishedCount,
        university: { select: { code: true } },
        department: { include: { faculty: true } },
      },
      orderBy: [{ level: "desc" }, { name: "asc" }],
    });
    res.status(200).json(new ApiResponse(200, {
      university: { code: university.code, name: university.name },
      programmes: programmes.map((p) => ({ ...programmeOut(p), paperCount: p._count.papers })),
    }, "Programmes fetched"));
  } catch (error) {
    next(new ApiError(500, error.message || "Error fetching programmes"));
  }
};

/**
 * GET /api/papers/programmes/:id
 * Every semester (or year) of the programme with its subjects and how many
 * papers each has.
 */
export const getProgramme = async (req, res, next) => {
  try {
    const programme = await visibleProgramme(Number(req.params.id));
    if (!programme) return next(new ApiError(404, "Programme not found"));
    const [links, counts] = await Promise.all([
      prisma.programmeSubject.findMany({
        where: { programmeId: programme.id, subject: { isActive: true } },
        include: { subject: true },
      }),
      prisma.paper.groupBy({
        by: ["subjectId", "term"],
        where: { programmeId: programme.id, status: "published" },
        _count: true,
      }),
    ]);
    const count = new Map(counts.map((c) => [`${c.subjectId}:${c.term}`, c._count]));
    const terms = Array.from({ length: programme.durationTerms }, (_, i) => ({ term: i + 1, subjects: [] }));
    for (const l of links) {
      const t = terms[l.term - 1];
      if (!t) continue;
      t.subjects.push({
        id: l.subject.id,
        code: l.subject.code,
        title: l.subject.title,
        paperCount: count.get(`${l.subject.id}:${l.term}`) ?? 0,
      });
    }
    for (const t of terms) t.subjects.sort((a, b) => a.title.localeCompare(b.title));
    res.status(200).json(new ApiResponse(200, {
      programme: programmeOut(programme),
      examTypes: examTypesOf(programme),
      terms,
    }, "Programme fetched"));
  } catch (error) {
    next(new ApiError(500, error.message || "Error fetching programme"));
  }
};

/**
 * GET /api/papers/programmes/:id/subjects/:subjectId
 * Published papers grouped by session, newest first. Each session lists
 * every exam type of the programme, so missing papers can be shown as
 * "not available yet".
 */
export const getSubjectPapers = async (req, res, next) => {
  try {
    const programme = await visibleProgramme(Number(req.params.id));
    if (!programme) return next(new ApiError(404, "Programme not found"));
    const subjectId = Number(req.params.subjectId);
    const links = await prisma.programmeSubject.findMany({
      where: { programmeId: programme.id, subjectId, subject: { isActive: true } },
      include: { subject: true },
      orderBy: { term: "asc" },
    });
    if (!links.length) return next(new ApiError(404, "Subject not found in this programme"));
    const papers = await prisma.paper.findMany({
      where: { programmeId: programme.id, subjectId, status: "published" },
      include: { examType: true },
      orderBy: [{ session: "desc" }, { createdAt: "asc" }],
    });
    const examTypes = examTypesOf(programme);
    const sessions = [...new Set(papers.map((p) => p.session))].sort(bySessionDesc).map((session) => ({
      session,
      papers: papers.filter((p) => p.session === session).map(toPublicPaper),
    }));
    const s = links[0].subject;
    res.status(200).json(new ApiResponse(200, {
      programme: programmeOut(programme),
      subject: { id: s.id, code: s.code, title: s.title, terms: links.map((l) => l.term) },
      examTypes,
      sessions,
    }, "Papers fetched"));
  } catch (error) {
    next(new ApiError(500, error.message || "Error fetching papers"));
  }
};
