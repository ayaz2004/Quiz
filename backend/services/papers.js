import crypto from "node:crypto";
import multer from "multer";
import { v2 as cloudinary } from "cloudinary";
import { ApiError } from "../utils/error.js";

// Course papers: university exam question papers that admins upload and
// students browse by programme, semester, subject, session and exam type.

export const MAX_PAPER_BYTES = 10 * 1024 * 1024;
export const LEVELS = ["school", "diploma", "ug", "pg", "phd"];
export const TERM_TYPES = ["semester", "annual"];
export const STATUSES = ["published", "unpublished"];

cloudinary.config({
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  secure: true,
});

/** One file in memory (checked before anything is stored). */
const memoryUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_PAPER_BYTES, files: 1 },
}).single("file");

/** multer with errors a person can act on. */
export const receivePaperFile = (req, res, next) =>
  memoryUpload(req, res, (err) => {
    if (!err) return next();
    if (err.code === "LIMIT_FILE_SIZE") return next(new ApiError(413, "The file is larger than 10 MB"));
    return next(new ApiError(400, err.message || "Could not read the file"));
  });

/**
 * The real type of [buffer] from its first bytes, whatever its name says.
 * Only PDF, JPEG and PNG are accepted.
 */
export const sniffFileType = (buffer) => {
  if (!buffer || buffer.length < 8) return null;
  if (buffer.subarray(0, 5).toString("latin1") === "%PDF-") return "pdf";
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) return "jpg";
  if (buffer.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return "png";
  return null;
};

export const sha256 = (buffer) => crypto.createHash("sha256").update(buffer).digest("hex");

/**
 * "2025-26": the academic session, with consecutive years. Returns the
 * normalised value or null.
 */
export const parseSession = (value) => {
  const m = /^(\d{4})\s*[-/]\s*(\d{2}|\d{4})$/.exec(String(value ?? "").trim());
  if (!m) return null;
  const start = Number(m[1]);
  const end = Number(m[2].length === 4 ? m[2] : `${String(start).slice(0, 2)}${m[2]}`);
  if (start < 2000 || start > 2100 || end !== start + 1) return null;
  return `${start}-${String(end).slice(2)}`;
};

/** Odd or even semester; null for annual programmes. */
export const termParity = (programme, term) =>
  programme.termType === "semester" ? (term % 2 === 1 ? "odd" : "even") : null;

// PDFs are stored as raw files: Cloudinary serves raw files as they are,
// whereas PDF delivery through the image pipeline can be switched off per
// account.
const resourceType = (fileType) => (fileType === "pdf" ? "raw" : "image");

/** Stores the file; returns where it is. Throws when the upload fails. */
export const storePaperFile = (buffer, fileType, hash, universityCode) =>
  new Promise((resolve, reject) => {
    const type = resourceType(fileType);
    const stream = cloudinary.uploader.upload_stream(
      {
        resource_type: type,
        folder: `papers/${universityCode}`,
        public_id: type === "raw" ? `${hash.slice(0, 24)}.pdf` : hash.slice(0, 24),
        overwrite: false,
        unique_filename: false,
      },
      (error, result) =>
        error ? reject(error) : resolve({ url: result.secure_url, publicId: result.public_id })
    );
    stream.end(buffer);
  });

/**
 * A short-lived link that serves the file. Cloudinary accounts block public
 * PDF delivery by default, so PDFs go through its signed download API,
 * which works either way. [download] asks for a file to save instead of a
 * page to view.
 */
export const paperDeliveryUrl = (paper, { download = false } = {}) => {
  const expiresAt = Math.floor(Date.now() / 1000) + 15 * 60;
  if (paper.fileType === "pdf") {
    return cloudinary.utils.private_download_url(paper.filePublicId, "", {
      resource_type: "raw",
      type: "upload",
      expires_at: expiresAt,
      attachment: download,
    });
  }
  return cloudinary.url(paper.filePublicId, {
    resource_type: "image",
    secure: true,
    ...(download ? { flags: "attachment" } : {}),
  });
};

/** Best effort: a stray file costs storage, not correctness. */
export const deletePaperFile = async (publicId, fileType) => {
  try {
    await cloudinary.uploader.destroy(publicId, { resource_type: resourceType(fileType), invalidate: true });
  } catch (error) {
    console.error("Could not delete paper file", publicId, error.message);
  }
};

/**
 * What students see of a paper. The file is opened through
 * GET /api/papers/files/:id, which always hands out a working link.
 */
export const toPublicPaper = (p) => ({
  id: p.id,
  session: p.session,
  term: p.term,
  termParity: p.termParity,
  examTypeId: p.examTypeId,
  examType: p.examType?.label ?? null,
  fileType: p.fileType,
  fileSize: p.fileSize,
  note: p.note,
  createdAt: p.createdAt,
});

/** Newest session first: "2025-26" sorts after "2024-25". */
export const bySessionDesc = (a, b) => b.localeCompare(a);
