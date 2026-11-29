-- CreateTable
CREATE TABLE "attendance_backups" (
    "user_id" INTEGER NOT NULL,
    "data" TEXT NOT NULL,
    "version" INTEGER NOT NULL DEFAULT 1,
    "client_updated_at" TIMESTAMP(3) NOT NULL,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "attendance_backups_pkey" PRIMARY KEY ("user_id")
);

-- AddForeignKey
ALTER TABLE "attendance_backups" ADD CONSTRAINT "attendance_backups_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
