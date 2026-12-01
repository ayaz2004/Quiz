-- Programmes now belong to a department, and departments to a faculty:
-- Faculty -> Department -> Programme -> Semester -> Subject.

-- CreateTable
CREATE TABLE "faculties" (
    "faculty_id" SERIAL NOT NULL,
    "university_id" INTEGER NOT NULL,
    "name" VARCHAR(150) NOT NULL,
    "display_order" INTEGER NOT NULL DEFAULT 0,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "faculties_pkey" PRIMARY KEY ("faculty_id")
);

-- CreateTable
CREATE TABLE "departments" (
    "department_id" SERIAL NOT NULL,
    "faculty_id" INTEGER NOT NULL,
    "name" VARCHAR(150) NOT NULL,
    "display_order" INTEGER NOT NULL DEFAULT 0,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "departments_pkey" PRIMARY KEY ("department_id")
);

-- CreateIndex
CREATE UNIQUE INDEX "faculties_university_id_name_key" ON "faculties"("university_id", "name");

-- CreateIndex
CREATE UNIQUE INDEX "departments_faculty_id_name_key" ON "departments"("faculty_id", "name");

-- AddForeignKey
ALTER TABLE "faculties" ADD CONSTRAINT "faculties_university_id_fkey" FOREIGN KEY ("university_id") REFERENCES "universities"("university_id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "departments" ADD CONSTRAINT "departments_faculty_id_fkey" FOREIGN KEY ("faculty_id") REFERENCES "faculties"("faculty_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- JMI's faculties and departments (jmi.ac.in, Academics).
INSERT INTO "faculties" ("university_id", "name", "display_order")
SELECT u."university_id", f.name, f.ord
FROM "universities" u,
     (VALUES
    ('Faculty of Architecture and Ekistics', 1),
    ('Faculty of Dentistry', 2),
    ('Faculty of Education', 3),
    ('Faculty of Engineering and Technology', 4),
    ('Faculty of Fine Arts', 5),
    ('Faculty of Humanities and Languages', 6),
    ('Faculty of Law', 7),
    ('Faculty of Management Studies', 8),
    ('Faculty of Sciences', 9),
    ('Faculty of Social Sciences', 10),
    ('Faculty of Life Sciences', 11)
     ) AS f(name, ord)
WHERE u."code" = 'jmi';

INSERT INTO "departments" ("faculty_id", "name", "display_order")
SELECT f."faculty_id", d.name, d.ord
FROM "faculties" f
JOIN "universities" u ON u."university_id" = f."university_id" AND u."code" = 'jmi'
JOIN (VALUES
    ('Faculty of Architecture and Ekistics', 'Department of Architecture', 1),
    ('Faculty of Dentistry', 'Department of Dental Sciences', 1),
    ('Faculty of Dentistry', 'Department of Medical Sciences', 2),
    ('Faculty of Education', 'Department of Educational Studies', 1),
    ('Faculty of Education', 'Department of Teacher Training & Non-Formal Education', 2),
    ('Faculty of Engineering and Technology', 'Department of Civil Engineering', 1),
    ('Faculty of Engineering and Technology', 'Department of Mechanical Engineering', 2),
    ('Faculty of Engineering and Technology', 'Department of Electrical Engineering', 3),
    ('Faculty of Engineering and Technology', 'Department of Electronics & Communication Engineering', 4),
    ('Faculty of Engineering and Technology', 'Department of Computer Engineering', 5),
    ('Faculty of Engineering and Technology', 'Department of Applied Sciences & Humanities', 6),
    ('Faculty of Engineering and Technology', 'Department of Environmental Science', 7),
    ('Faculty of Engineering and Technology', 'University Polytechnic', 8),
    ('Faculty of Fine Arts', 'Department of Applied Art', 1),
    ('Faculty of Fine Arts', 'Department of Painting', 2),
    ('Faculty of Fine Arts', 'Department of Sculpture', 3),
    ('Faculty of Fine Arts', 'Department of Art Education', 4),
    ('Faculty of Fine Arts', 'Department of Art History & Art Appreciation', 5),
    ('Faculty of Fine Arts', 'Department of Graphic Art', 6),
    ('Faculty of Humanities and Languages', 'Department of Arabic', 1),
    ('Faculty of Humanities and Languages', 'Department of English', 2),
    ('Faculty of Humanities and Languages', 'Department of Foreign Languages', 3),
    ('Faculty of Humanities and Languages', 'Department of Hindi', 4),
    ('Faculty of Humanities and Languages', 'Department of History & Culture', 5),
    ('Faculty of Humanities and Languages', 'Department of Islamic Studies', 6),
    ('Faculty of Humanities and Languages', 'Department of Persian', 7),
    ('Faculty of Humanities and Languages', 'Department of Sanskrit', 8),
    ('Faculty of Humanities and Languages', 'Department of Urdu', 9),
    ('Faculty of Law', 'Department of Law', 1),
    ('Faculty of Management Studies', 'Department of Management Studies', 1),
    ('Faculty of Management Studies', 'Department of Hospital Management & Hospice Studies', 2),
    ('Faculty of Management Studies', 'Department of Tourism & Hospitality Management', 3),
    ('Faculty of Sciences', 'Department of Physics', 1),
    ('Faculty of Sciences', 'Department of Chemistry', 2),
    ('Faculty of Sciences', 'Department of Mathematics', 3),
    ('Faculty of Sciences', 'Department of Computer Science', 4),
    ('Faculty of Sciences', 'Department of Geography', 5),
    ('Faculty of Social Sciences', 'Department of Adult & Continuing Education & Extension', 1),
    ('Faculty of Social Sciences', 'Department of Commerce & Business Studies', 2),
    ('Faculty of Social Sciences', 'Department of Economics', 3),
    ('Faculty of Social Sciences', 'Department of Political Science', 4),
    ('Faculty of Social Sciences', 'Department of Psychology', 5),
    ('Faculty of Social Sciences', 'Department of Social Work', 6),
    ('Faculty of Social Sciences', 'Department of Sociology', 7),
    ('Faculty of Life Sciences', 'Department of Biosciences', 1),
    ('Faculty of Life Sciences', 'Department of Biotechnology', 2)
) AS d(faculty, name, ord) ON d.faculty = f."name";

-- Link existing programmes to their department by the name they carried.
ALTER TABLE "programmes" ADD COLUMN "department_id" INTEGER;

UPDATE "programmes" p
SET "department_id" = d."department_id"
FROM "departments" d
JOIN "faculties" f ON f."faculty_id" = d."faculty_id"
WHERE f."university_id" = p."university_id"
  AND regexp_replace(lower(replace(d."name", '&', 'and')), '[^a-z]', '', 'g')
    = regexp_replace(lower(replace(coalesce(p."department", ''), '&', 'and')), '[^a-z]', '', 'g');

-- Any programme whose department was not recognised goes to an "Other"
-- department, to be moved from the admin panel.
INSERT INTO "faculties" ("university_id", "name", "display_order")
SELECT DISTINCT p."university_id", 'Other', 99
FROM "programmes" p WHERE p."department_id" IS NULL
ON CONFLICT ("university_id", "name") DO NOTHING;

INSERT INTO "departments" ("faculty_id", "name", "display_order")
SELECT f."faculty_id", 'Other programmes', 99
FROM "faculties" f
WHERE f."name" = 'Other'
  AND EXISTS (SELECT 1 FROM "programmes" p WHERE p."department_id" IS NULL AND p."university_id" = f."university_id")
ON CONFLICT ("faculty_id", "name") DO NOTHING;

UPDATE "programmes" p
SET "department_id" = d."department_id"
FROM "departments" d
JOIN "faculties" f ON f."faculty_id" = d."faculty_id"
WHERE p."department_id" IS NULL
  AND f."university_id" = p."university_id"
  AND f."name" = 'Other' AND d."name" = 'Other programmes';

ALTER TABLE "programmes" ALTER COLUMN "department_id" SET NOT NULL;

-- The free-text columns are replaced by the department link.
ALTER TABLE "programmes" DROP COLUMN "department",
DROP COLUMN "faculty";

-- CreateIndex
CREATE INDEX "programmes_department_id_idx" ON "programmes"("department_id");

-- AddForeignKey
ALTER TABLE "programmes" ADD CONSTRAINT "programmes_department_id_fkey" FOREIGN KEY ("department_id") REFERENCES "departments"("department_id") ON DELETE RESTRICT ON UPDATE CASCADE;
