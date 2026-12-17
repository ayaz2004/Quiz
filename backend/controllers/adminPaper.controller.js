import { searchWhere } from "../utils/search.js";
import prisma from "../config/db.config.js";
import { ApiResponse } from "../utils/apiResponse.js";
import { ApiError } from "../utils/error.js";
import {
  LEVELS,
  STATUSES,
  TERM_TYPES,
  deletePaperFile,
  paperDeliveryUrl,
  parseSession,
  sha256,
  sniffFileType,
  storePaperFile,
  termParity,
} from "../services/papers.js";

// Admin-only: the catalogue (universities, programmes, subjects, exam
// types) and the papers themselves. The routes sit behind verifyAdmin.

const str = (v, max) => (typeof v === "string" && v.trim() ? v.trim().slice(0, max) : null);
const int = (v) => (Number.isInteger(Number(v)) && v !== "" && v !== null ? Number(v) : null);
const bool = (v, fallback) => (typeof v === "boolean" ? v : v === "true" ? true : v === "false" ? false : fallback);
const conflict = (error, what) =>
  error.code === "P2002" ? new ApiError(409, `${what} already exists`) : new ApiError(500, error.message);

// ---- Catalogue -------------------------------------------------------------

/**
 * GET /api/admin/papers/catalogue?university=jmi
 * Everything an admin needs to set up and upload, inactive items included.
 */
export const getCatalogue = async (req, res, next) => {
  try {
    const universities = await prisma.university.findMany({ orderBy: { name: "asc" } });
    const code = req.query.university || universities.find((u) => u.isActive)?.code || universities[0]?.code;
    const university = universities.find((u) => u.code === code);
    if (!university) {
      return res.status(200).json(new ApiResponse(200, { universities, university: null, faculties: [], programmes: [], subjects: [], examTypes: [] }, "No universities"));
    }
    const [faculties, programmes, subjects, examTypes] = await Promise.all([
      prisma.faculty.findMany({
        where: { universityId: university.id },
        include: {
          departments: {
            include: { _count: { select: { programmes: true } } },
            orderBy: [{ displayOrder: "asc" }, { name: "asc" }],
          },
        },
        orderBy: [{ displayOrder: "asc" }, { name: "asc" }],
      }),
      prisma.programme.findMany({
        where: { universityId: university.id },
        include: { examTypes: true, department: { include: { faculty: true } }, _count: { select: { papers: true } } },
        orderBy: { name: "asc" },
      }),
      prisma.subject.findMany({
        where: { universityId: university.id },
        include: { programmes: true, _count: { select: { papers: true } } },
        orderBy: { title: "asc" },
      }),
      prisma.examType.findMany({
        where: { universityId: university.id },
        orderBy: [{ displayOrder: "asc" }, { label: "asc" }],
      }),
    ]);
    res.status(200).json(new ApiResponse(200, {
      universities,
      university,
      faculties: faculties.map(({ departments, ...f }) => ({
        ...f,
        departments: departments.map(({ _count, ...d }) => ({ ...d, programmeCount: _count.programmes })),
      })),
      programmes: programmes.map(({ examTypes: et, _count, department, ...p }) => ({
        ...p,
        departmentName: department.name,
        facultyId: department.facultyId,
        facultyName: department.faculty.name,
        examTypeIds: et.map((e) => e.examTypeId),
        paperCount: _count.papers,
      })),
      subjects: subjects.map(({ programmes: links, _count, ...s }) => ({
        ...s,
        links: links.map((l) => ({ programmeId: l.programmeId, term: l.term })),
        paperCount: _count.papers,
      })),
      examTypes,
      levels: LEVELS,
      termTypes: TERM_TYPES,
    }, "Catalogue fetched"));
  } catch (error) {
    next(new ApiError(500, error.message || "Error fetching catalogue"));
  }
};

const readUniversity = (b) => {
  const code = str(b.code, 20)?.toLowerCase();
  const name = str(b.name, 150);
  if (!code || !/^[a-z0-9-]+$/.test(code)) return { error: "Code: lowercase letters and digits, e.g. jmi" };
  if (!name) return { error: "Name is required" };
  return { data: { code, name, isActive: bool(b.isActive, false) } };
};

export const createUniversity = async (req, res, next) => {
  const { data, error } = readUniversity(req.body ?? {});
  if (error) return next(new ApiError(400, error));
  try {
    const u = await prisma.university.create({ data });
    res.status(201).json(new ApiResponse(201, { university: u }, "University added"));
  } catch (e) {
    next(conflict(e, "A university with this code"));
  }
};

export const updateUniversity = async (req, res, next) => {
  const { data, error } = readUniversity(req.body ?? {});
  if (error) return next(new ApiError(400, error));
  try {
    const u = await prisma.university.update({ where: { id: Number(req.params.id) }, data });
    res.status(200).json(new ApiResponse(200, { university: u }, "University updated"));
  } catch (e) {
    if (e.code === "P2025") return next(new ApiError(404, "University not found"));
    next(conflict(e, "A university with this code"));
  }
};

// ---- Faculties and departments --------------------------------------------

const readFaculty = (b) => {
  const universityId = int(b.universityId);
  const name = str(b.name, 150);
  if (!universityId) return { error: "University is required" };
  if (!name) return { error: "Name is required, e.g. Faculty of Engineering and Technology" };
  return { data: { universityId, name, displayOrder: int(b.displayOrder) ?? 0, isActive: bool(b.isActive, true) } };
};

export const createFaculty = async (req, res, next) => {
  const { data, error } = readFaculty(req.body ?? {});
  if (error) return next(new ApiError(400, error));
  try {
    const f = await prisma.faculty.create({ data });
    res.status(201).json(new ApiResponse(201, { faculty: f }, "Faculty added"));
  } catch (e) {
    next(conflict(e, "A faculty with this name"));
  }
};

export const updateFaculty = async (req, res, next) => {
  const { data, error } = readFaculty(req.body ?? {});
  if (error) return next(new ApiError(400, error));
  try {
    const f = await prisma.faculty.update({ where: { id: Number(req.params.id) }, data });
    res.status(200).json(new ApiResponse(200, { faculty: f }, "Faculty updated"));
  } catch (e) {
    if (e.code === "P2025") return next(new ApiError(404, "Faculty not found"));
    next(conflict(e, "A faculty with this name"));
  }
};

const readDepartment = async (b) => {
  const facultyId = int(b.facultyId);
  const name = str(b.name, 150);
  if (!facultyId) return { error: "Faculty is required" };
  if (!name) return { error: "Name is required, e.g. Department of Computer Engineering" };
  const faculty = await prisma.faculty.findUnique({ where: { id: facultyId } });
  if (!faculty) return { error: "Faculty not found" };
  return { faculty, data: { facultyId, name, displayOrder: int(b.displayOrder) ?? 0, isActive: bool(b.isActive, true) } };
};

export const createDepartment = async (req, res, next) => {
  try {
    const { data, error } = await readDepartment(req.body ?? {});
    if (error) return next(new ApiError(400, error));
    const d = await prisma.department.create({ data });
    res.status(201).json(new ApiResponse(201, { department: d }, "Department added"));
  } catch (e) {
    next(conflict(e, "A department with this name in that faculty"));
  }
};

/** Moving a department to another faculty keeps its programmes with it. */
export const updateDepartment = async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const existing = await prisma.department.findUnique({ where: { id }, include: { faculty: true } });
    if (!existing) return next(new ApiError(404, "Department not found"));
    const { data, faculty, error } = await readDepartment(req.body ?? {});
    if (error) return next(new ApiError(400, error));
    if (faculty.universityId !== existing.faculty.universityId) {
      return next(new ApiError(400, "A department cannot move to another university"));
    }
    const d = await prisma.department.update({ where: { id }, data });
    res.status(200).json(new ApiResponse(200, { department: d }, "Department updated"));
  } catch (e) {
    next(conflict(e, "A department with this name in that faculty"));
  }
};

// ---- Programmes --------------------------------------------------------------

const readProgramme = async (b) => {
  const departmentId = int(b.departmentId);
  const name = str(b.name, 150);
  const durationTerms = int(b.durationTerms);
  if (!departmentId) return { error: "Department is required" };
  const department = await prisma.department.findUnique({ where: { id: departmentId }, include: { faculty: true } });
  if (!department) return { error: "Department not found" };
  const universityId = department.faculty.universityId;
  if (!name) return { error: "Name is required" };
  if (!LEVELS.includes(b.level)) return { error: "Unknown level" };
  if (!TERM_TYPES.includes(b.termType)) return { error: "Choose semester or annual" };
  if (!durationTerms || durationTerms < 1 || durationTerms > 14) return { error: "Duration must be 1 to 14 semesters or years" };
  const examTypeIds = [...new Set((Array.isArray(b.examTypeIds) ? b.examTypeIds : []).map(Number))];
  const valid = await prisma.examType.count({ where: { id: { in: examTypeIds }, universityId } });
  if (valid !== examTypeIds.length) return { error: "An exam type belongs to another university" };
  return {
    data: {
      universityId,
      departmentId,
      name,
      level: b.level,
      termType: b.termType,
      durationTerms,
      isActive: bool(b.isActive, true),
    },
    examTypeIds,
  };
};

export const createProgramme = async (req, res, next) => {
  try {
    const { data, examTypeIds, error } = await readProgramme(req.body ?? {});
    if (error) return next(new ApiError(400, error));
    const p = await prisma.programme.create({
      data: { ...data, examTypes: { create: examTypeIds.map((examTypeId) => ({ examTypeId })) } },
    });
    res.status(201).json(new ApiResponse(201, { programme: p }, "Programme added"));
  } catch (e) {
    next(conflict(e, "A programme with this name"));
  }
};

export const updateProgramme = async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const { data, examTypeIds, error } = await readProgramme(req.body ?? {});
    if (error) return next(new ApiError(400, error));
    const existing = await prisma.programme.findUnique({ where: { id } });
    if (!existing) return next(new ApiError(404, "Programme not found"));
    if (existing.universityId !== data.universityId) return next(new ApiError(400, "A programme cannot move to another university"));
    const p = await prisma.$transaction(async (tx) => {
      await tx.programmeExamType.deleteMany({ where: { programmeId: id } });
      return tx.programme.update({
        where: { id },
        data: { ...data, examTypes: { create: examTypeIds.map((examTypeId) => ({ examTypeId })) } },
      });
    });
    res.status(200).json(new ApiResponse(200, { programme: p }, "Programme updated"));
  } catch (e) {
    next(conflict(e, "A programme with this name"));
  }
};

const readSubject = async (b) => {
  const universityId = int(b.universityId);
  const title = str(b.title, 200);
  if (!universityId) return { error: "University is required" };
  if (!title) return { error: "Title is required" };
  const raw = Array.isArray(b.links) ? b.links : [];
  const links = [];
  const seen = new Set();
  for (const l of raw) {
    const programmeId = int(l.programmeId);
    const term = int(l.term);
    const key = `${programmeId}:${term}`;
    if (!programmeId || !term || seen.has(key)) continue;
    seen.add(key);
    links.push({ programmeId, term });
  }
  const programmes = await prisma.programme.findMany({ where: { id: { in: links.map((l) => l.programmeId) } } });
  const byId = new Map(programmes.map((p) => [p.id, p]));
  for (const l of links) {
    const p = byId.get(l.programmeId);
    if (!p || p.universityId !== universityId) return { error: "A programme belongs to another university" };
    if (l.term < 1 || l.term > p.durationTerms) {
      return { error: `${p.name} has ${p.durationTerms} ${p.termType === "annual" ? "years" : "semesters"}` };
    }
  }
  return { data: { universityId, title, code: str(b.code, 30), isActive: bool(b.isActive, true) }, links };
};

export const createSubject = async (req, res, next) => {
  try {
    const { data, links, error } = await readSubject(req.body ?? {});
    if (error) return next(new ApiError(400, error));
    const s = await prisma.subject.create({ data: { ...data, programmes: { create: links } } });
    res.status(201).json(new ApiResponse(201, { subject: s }, "Subject added"));
  } catch (e) {
    next(new ApiError(500, e.message || "Error adding subject"));
  }
};

export const updateSubject = async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const { data, links, error } = await readSubject(req.body ?? {});
    if (error) return next(new ApiError(400, error));
    const existing = await prisma.subject.findUnique({ where: { id } });
    if (!existing) return next(new ApiError(404, "Subject not found"));
    // A link that already has papers cannot be removed: they would lose
    // their place in the catalogue.
    const used = await prisma.paper.findMany({ where: { subjectId: id }, select: { programmeId: true, term: true }, distinct: ["programmeId", "term"] });
    const kept = new Set(links.map((l) => `${l.programmeId}:${l.term}`));
    if (used.some((u) => !kept.has(`${u.programmeId}:${u.term}`))) {
      return next(new ApiError(400, "This subject has papers for a programme and semester you removed. Move or unpublish those papers first."));
    }
    const s = await prisma.$transaction(async (tx) => {
      await tx.programmeSubject.deleteMany({ where: { subjectId: id } });
      return tx.subject.update({ where: { id }, data: { ...data, programmes: { create: links } } });
    });
    res.status(200).json(new ApiResponse(200, { subject: s }, "Subject updated"));
  } catch (e) {
    next(new ApiError(500, e.message || "Error updating subject"));
  }
};

const readExamType = (b) => {
  const universityId = int(b.universityId);
  const label = str(b.label, 80);
  if (!universityId) return { error: "University is required" };
  if (!label) return { error: "Label is required" };
  return { data: { universityId, label, displayOrder: int(b.displayOrder) ?? 0, isActive: bool(b.isActive, true) } };
};

export const createExamType = async (req, res, next) => {
  const { data, error } = readExamType(req.body ?? {});
  if (error) return next(new ApiError(400, error));
  try {
    const e = await prisma.examType.create({ data });
    res.status(201).json(new ApiResponse(201, { examType: e }, "Exam type added"));
  } catch (e) {
    next(conflict(e, "An exam type with this label"));
  }
};

export const updateExamType = async (req, res, next) => {
  const { data, error } = readExamType(req.body ?? {});
  if (error) return next(new ApiError(400, error));
  try {
    const e = await prisma.examType.update({ where: { id: Number(req.params.id) }, data });
    res.status(200).json(new ApiResponse(200, { examType: e }, "Exam type updated"));
  } catch (e) {
    if (e.code === "P2025") return next(new ApiError(404, "Exam type not found"));
    next(conflict(e, "An exam type with this label"));
  }
};

// ---- Papers -----------------------------------------------------------------

/**
 * Checks that programme, subject, semester and exam type fit together.
 * Returns the fields to store or an error message.
 */
const readPaperFields = async (b) => {
  const programmeId = int(b.programmeId);
  const subjectId = int(b.subjectId);
  const examTypeId = int(b.examTypeId);
  const term = int(b.term);
  const session = parseSession(b.session);
  if (!programmeId || !subjectId || !examTypeId || !term) return { error: "Choose programme, semester, subject and exam type" };
  if (!session) return { error: "Session must look like 2025-26" };
  const programme = await prisma.programme.findUnique({
    where: { id: programmeId },
    include: { university: true, examTypes: true },
  });
  if (!programme) return { error: "Programme not found" };
  const link = await prisma.programmeSubject.findUnique({
    where: { programmeId_subjectId_term: { programmeId, subjectId, term } },
  });
  if (!link) return { error: "This subject is not taught in that semester of this programme" };
  if (!programme.examTypes.some((e) => e.examTypeId === examTypeId)) {
    return { error: "This programme does not have that exam type" };
  }
  const status = b.status === undefined ? undefined : STATUSES.includes(b.status) ? b.status : null;
  if (status === null) return { error: "Status must be published or unpublished" };
  return {
    programme,
    data: {
      programmeId,
      subjectId,
      examTypeId,
      term,
      session,
      termParity: termParity(programme, term),
      note: str(b.note, 300),
      ...(status ? { status } : {}),
    },
  };
};

/** The file from the request, checked; or an ApiError. */
const readFile = async (file, exceptPaperId) => {
  if (!file?.buffer?.length) return { error: new ApiError(400, "Attach the paper as a PDF, JPG or PNG") };
  const fileType = sniffFileType(file.buffer);
  if (!fileType) return { error: new ApiError(400, "Only PDF, JPG and PNG files are accepted") };
  const fileHash = sha256(file.buffer);
  const same = await prisma.paper.findUnique({ where: { fileHash }, select: { id: true } });
  if (same && same.id !== exceptPaperId) {
    return { error: new ApiError(409, "This exact file has already been uploaded", [{ code: "duplicate_file", paperId: same.id }]) };
  }
  return { fileType, fileHash, size: file.buffer.length };
};

/** The admin's view of a paper, with a fresh link to open its file. */
const adminPaper = (p) => {
  const { fileHash, filePublicId, ...rest } = p;
  return { ...rest, viewUrl: paperDeliveryUrl({ fileType: p.fileType, filePublicId }) };
};

const paperInclude = {
  programme: { select: { id: true, name: true } },
  subject: { select: { id: true, code: true, title: true } },
  examType: { select: { id: true, label: true } },
  uploadedBy: { select: { id: true, email: true } },
};

/**
 * GET /api/admin/papers?university=&programmeId=&subjectId=&status=&session=&page=
 */
export const listPapers = async (req, res, next) => {
  try {
    const page = Math.max(1, int(req.query.page) ?? 1);
    const take = 30;
    const where = {};
    if (req.query.university) where.programme = { university: { code: req.query.university } };
    if (int(req.query.programmeId)) where.programmeId = int(req.query.programmeId);
    if (int(req.query.subjectId)) where.subjectId = int(req.query.subjectId);
    if (STATUSES.includes(req.query.status)) where.status = req.query.status;
    if (parseSession(req.query.session)) where.session = parseSession(req.query.session);
    // ?search= matches the subject code or title, or the paper's note.
    Object.assign(where, searchWhere(req.query.search, (w) => [
      { subject: { code: { contains: w, mode: "insensitive" } } },
      { subject: { title: { contains: w, mode: "insensitive" } } },
      { note: { contains: w, mode: "insensitive" } },
    ]));
    const [total, papers] = await Promise.all([
      prisma.paper.count({ where }),
      prisma.paper.findMany({
        where,
        include: paperInclude,
        orderBy: [{ createdAt: "desc" }],
        skip: (page - 1) * take,
        take,
      }),
    ]);
    res.status(200).json(new ApiResponse(200, { papers: papers.map(adminPaper), total, page, pages: Math.ceil(total / take) }, "Papers fetched"));
  } catch (error) {
    next(new ApiError(500, error.message || "Error fetching papers"));
  }
};

/**
 * POST /api/admin/papers (multipart: file + fields)
 * Publishes at once. Refuses an identical file; warns (409 slot_taken)
 * when the same subject, session and exam type already has a paper, unless
 * confirmDuplicate is set.
 */
export const createPaper = async (req, res, next) => {
  try {
    const { data, programme, error } = await readPaperFields(req.body ?? {});
    if (error) return next(new ApiError(400, error));
    const file = await readFile(req.file);
    if (file.error) return next(file.error);

    if (!bool(req.body.confirmDuplicate, false)) {
      const taken = await prisma.paper.findFirst({
        where: { programmeId: data.programmeId, subjectId: data.subjectId, term: data.term, session: data.session, examTypeId: data.examTypeId },
        select: { id: true, status: true },
      });
      if (taken) {
        return next(new ApiError(409, "This subject already has a paper for that session and exam type. Upload anyway?", [
          { code: "slot_taken", paperId: taken.id, status: taken.status },
        ]));
      }
    }

    const stored = await storePaperFile(req.file.buffer, file.fileType, file.fileHash, programme.university.code);
    try {
      const paper = await prisma.paper.create({
        data: {
          ...data,
          status: "published",
          fileUrl: stored.url,
          filePublicId: stored.publicId,
          fileType: file.fileType,
          fileSize: file.size,
          fileHash: file.fileHash,
          uploadedById: req.user.id,
        },
        include: paperInclude,
      });
      res.status(201).json(new ApiResponse(201, { paper: adminPaper(paper) }, "Paper published"));
    } catch (e) {
      await deletePaperFile(stored.publicId, file.fileType);
      throw e;
    }
  } catch (error) {
    next(new ApiError(500, error.message || "Error uploading paper"));
  }
};

/**
 * PUT /api/admin/papers/:id  { programmeId, subjectId, term, examTypeId, session, note, status }
 */
export const updatePaper = async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const existing = await prisma.paper.findUnique({ where: { id } });
    if (!existing) return next(new ApiError(404, "Paper not found"));
    const { data, error } = await readPaperFields({ ...existing, ...req.body });
    if (error) return next(new ApiError(400, error));
    const paper = await prisma.paper.update({ where: { id }, data, include: paperInclude });
    res.status(200).json(new ApiResponse(200, { paper: adminPaper(paper) }, paper.status === "published" ? "Paper saved" : "Paper unpublished"));
  } catch (error) {
    next(new ApiError(500, error.message || "Error updating paper"));
  }
};

/**
 * PUT /api/admin/papers/:id/file (multipart: file)
 */
export const replacePaperFile = async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const existing = await prisma.paper.findUnique({ where: { id }, include: { programme: { include: { university: true } } } });
    if (!existing) return next(new ApiError(404, "Paper not found"));
    const file = await readFile(req.file, id);
    if (file.error) return next(file.error);
    if (file.fileHash === existing.fileHash) return next(new ApiError(400, "That is the same file"));
    const stored = await storePaperFile(req.file.buffer, file.fileType, file.fileHash, existing.programme.university.code);
    const paper = await prisma.paper.update({
      where: { id },
      data: {
        fileUrl: stored.url,
        filePublicId: stored.publicId,
        fileType: file.fileType,
        fileSize: file.size,
        fileHash: file.fileHash,
        uploadedById: req.user.id,
      },
      include: paperInclude,
    });
    await deletePaperFile(existing.filePublicId, existing.fileType);
    res.status(200).json(new ApiResponse(200, { paper: adminPaper(paper) }, "File replaced"));
  } catch (error) {
    next(new ApiError(500, error.message || "Error replacing file"));
  }
};
