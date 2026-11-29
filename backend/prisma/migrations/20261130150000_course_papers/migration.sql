-- CreateTable
CREATE TABLE "universities" (
    "university_id" SERIAL NOT NULL,
    "code" VARCHAR(20) NOT NULL,
    "name" VARCHAR(150) NOT NULL,
    "is_active" BOOLEAN NOT NULL DEFAULT false,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "universities_pkey" PRIMARY KEY ("university_id")
);

-- CreateTable
CREATE TABLE "programmes" (
    "programme_id" SERIAL NOT NULL,
    "university_id" INTEGER NOT NULL,
    "faculty" VARCHAR(150),
    "department" VARCHAR(150),
    "name" VARCHAR(150) NOT NULL,
    "level" VARCHAR(20) NOT NULL,
    "term_type" VARCHAR(10) NOT NULL DEFAULT 'semester',
    "duration_terms" INTEGER NOT NULL,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "programmes_pkey" PRIMARY KEY ("programme_id")
);

-- CreateTable
CREATE TABLE "subjects" (
    "subject_id" SERIAL NOT NULL,
    "university_id" INTEGER NOT NULL,
    "code" VARCHAR(30),
    "title" VARCHAR(200) NOT NULL,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "subjects_pkey" PRIMARY KEY ("subject_id")
);

-- CreateTable
CREATE TABLE "programme_subjects" (
    "programme_subject_id" SERIAL NOT NULL,
    "programme_id" INTEGER NOT NULL,
    "subject_id" INTEGER NOT NULL,
    "term" INTEGER NOT NULL,

    CONSTRAINT "programme_subjects_pkey" PRIMARY KEY ("programme_subject_id")
);

-- CreateTable
CREATE TABLE "exam_types" (
    "exam_type_id" SERIAL NOT NULL,
    "university_id" INTEGER NOT NULL,
    "label" VARCHAR(80) NOT NULL,
    "display_order" INTEGER NOT NULL DEFAULT 0,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "exam_types_pkey" PRIMARY KEY ("exam_type_id")
);

-- CreateTable
CREATE TABLE "programme_exam_types" (
    "programme_id" INTEGER NOT NULL,
    "exam_type_id" INTEGER NOT NULL,

    CONSTRAINT "programme_exam_types_pkey" PRIMARY KEY ("programme_id","exam_type_id")
);

-- CreateTable
CREATE TABLE "papers" (
    "paper_id" SERIAL NOT NULL,
    "subject_id" INTEGER NOT NULL,
    "programme_id" INTEGER NOT NULL,
    "exam_type_id" INTEGER NOT NULL,
    "term" INTEGER NOT NULL,
    "session" VARCHAR(9) NOT NULL,
    "term_parity" VARCHAR(4),
    "file_url" TEXT NOT NULL,
    "file_public_id" VARCHAR(255) NOT NULL,
    "file_type" VARCHAR(10) NOT NULL,
    "file_size" INTEGER NOT NULL,
    "file_hash" VARCHAR(64) NOT NULL,
    "status" VARCHAR(12) NOT NULL DEFAULT 'published',
    "note" VARCHAR(300),
    "uploaded_by_id" INTEGER NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "papers_pkey" PRIMARY KEY ("paper_id")
);

-- CreateIndex
CREATE UNIQUE INDEX "universities_code_key" ON "universities"("code");

-- CreateIndex
CREATE UNIQUE INDEX "programmes_university_id_name_key" ON "programmes"("university_id", "name");

-- CreateIndex
CREATE INDEX "subjects_university_id_idx" ON "subjects"("university_id");

-- CreateIndex
CREATE INDEX "programme_subjects_subject_id_idx" ON "programme_subjects"("subject_id");

-- CreateIndex
CREATE UNIQUE INDEX "programme_subjects_programme_id_subject_id_term_key" ON "programme_subjects"("programme_id", "subject_id", "term");

-- CreateIndex
CREATE UNIQUE INDEX "exam_types_university_id_label_key" ON "exam_types"("university_id", "label");

-- CreateIndex
CREATE UNIQUE INDEX "papers_file_hash_key" ON "papers"("file_hash");

-- CreateIndex
CREATE INDEX "papers_subject_id_session_exam_type_id_status_idx" ON "papers"("subject_id", "session", "exam_type_id", "status");

-- CreateIndex
CREATE INDEX "papers_programme_id_term_status_idx" ON "papers"("programme_id", "term", "status");

-- AddForeignKey
ALTER TABLE "programmes" ADD CONSTRAINT "programmes_university_id_fkey" FOREIGN KEY ("university_id") REFERENCES "universities"("university_id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "subjects" ADD CONSTRAINT "subjects_university_id_fkey" FOREIGN KEY ("university_id") REFERENCES "universities"("university_id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "programme_subjects" ADD CONSTRAINT "programme_subjects_programme_id_fkey" FOREIGN KEY ("programme_id") REFERENCES "programmes"("programme_id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "programme_subjects" ADD CONSTRAINT "programme_subjects_subject_id_fkey" FOREIGN KEY ("subject_id") REFERENCES "subjects"("subject_id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "exam_types" ADD CONSTRAINT "exam_types_university_id_fkey" FOREIGN KEY ("university_id") REFERENCES "universities"("university_id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "programme_exam_types" ADD CONSTRAINT "programme_exam_types_programme_id_fkey" FOREIGN KEY ("programme_id") REFERENCES "programmes"("programme_id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "programme_exam_types" ADD CONSTRAINT "programme_exam_types_exam_type_id_fkey" FOREIGN KEY ("exam_type_id") REFERENCES "exam_types"("exam_type_id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "papers" ADD CONSTRAINT "papers_subject_id_fkey" FOREIGN KEY ("subject_id") REFERENCES "subjects"("subject_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "papers" ADD CONSTRAINT "papers_programme_id_fkey" FOREIGN KEY ("programme_id") REFERENCES "programmes"("programme_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "papers" ADD CONSTRAINT "papers_exam_type_id_fkey" FOREIGN KEY ("exam_type_id") REFERENCES "exam_types"("exam_type_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "papers" ADD CONSTRAINT "papers_uploaded_by_id_fkey" FOREIGN KEY ("uploaded_by_id") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;


-- Starting data. JMI is live; AMU is added later as data.
INSERT INTO "universities" ("code", "name", "is_active") VALUES
    ('jmi', 'Jamia Millia Islamia', true),
    ('amu', 'Aligarh Muslim University', false);

-- JMI exam types. B.Tech uses the first three; four-year UG and PG courses
-- leave the number of internal tests to each Board of Studies, so a generic
-- internal test exists too; annual programmes (B.Arch, BDS) use the last.
INSERT INTO "exam_types" ("university_id", "label", "display_order")
SELECT u."university_id", t.label, t.ord
FROM "universities" u,
     (VALUES ('Sessional 1 / Mid-term 1', 1),
             ('Sessional 2 / Mid-term 2', 2),
             ('End Semester', 3),
             ('Internal Test', 4),
             ('Annual Exam', 5)) AS t(label, ord)
WHERE u."code" = 'jmi';

-- The first programme. Its subjects are added from the admin panel.
INSERT INTO "programmes" ("university_id", "faculty", "department", "name", "level", "term_type", "duration_terms", "updated_at")
SELECT "university_id", 'Faculty of Engineering & Technology', 'Department of Computer Engineering',
       'B.Tech Computer Engineering', 'ug', 'semester', 8, CURRENT_TIMESTAMP
FROM "universities" WHERE "code" = 'jmi';

INSERT INTO "programme_exam_types" ("programme_id", "exam_type_id")
SELECT p."programme_id", e."exam_type_id"
FROM "programmes" p
JOIN "exam_types" e ON e."university_id" = p."university_id"
WHERE p."name" = 'B.Tech Computer Engineering'
  AND e."label" IN ('Sessional 1 / Mid-term 1', 'Sessional 2 / Mid-term 2', 'End Semester');
