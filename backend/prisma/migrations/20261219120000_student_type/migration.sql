-- Student type on the account: preparing for an entrance exam (aspirant),
-- already studying at JMI/AMU (student), or both. Was kept only on the
-- phone before, so it was lost on sign-out and on a new phone.

-- CreateEnum
CREATE TYPE "student_type" AS ENUM ('aspirant', 'student', 'both');

-- AlterTable
ALTER TABLE "study_profiles" ADD COLUMN     "department_id" INTEGER,
ADD COLUMN     "programme_id" INTEGER,
ADD COLUMN     "student_type" "student_type",
ADD COLUMN     "university" VARCHAR(3),
ADD COLUMN     "year_of_study" SMALLINT;

-- AddForeignKey
ALTER TABLE "study_profiles" ADD CONSTRAINT "study_profiles_department_id_fkey" FOREIGN KEY ("department_id") REFERENCES "departments"("department_id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "study_profiles" ADD CONSTRAINT "study_profiles_programme_id_fkey" FOREIGN KEY ("programme_id") REFERENCES "programmes"("programme_id") ON DELETE SET NULL ON UPDATE CASCADE;


-- Accounts that already set a target exam are aspirants.
UPDATE "study_profiles" SET "student_type" = 'aspirant'
WHERE "target_course_key" IS NOT NULL;
