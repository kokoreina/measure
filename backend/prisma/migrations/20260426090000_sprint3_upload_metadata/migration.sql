-- CreateEnum
CREATE TYPE "UploadDataType" AS ENUM ('REQUIREMENTS', 'TEST_CASES', 'TEST_EXECUTIONS', 'BUGS', 'CODE_COVERAGE');

-- CreateTable
CREATE TABLE "upload_metadata" (
    "id" UUID NOT NULL,
    "project_id" UUID NOT NULL,
    "data_type" "UploadDataType" NOT NULL,
    "file_name" TEXT NOT NULL,
    "mime_type" TEXT,
    "file_size" INTEGER NOT NULL,
    "total_rows" INTEGER NOT NULL,
    "imported_rows" INTEGER NOT NULL,
    "warning_count" INTEGER NOT NULL DEFAULT 0,
    "uploaded_by_id" UUID,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "upload_metadata_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "idx_upload_metadata_project_id" ON "upload_metadata"("project_id");

-- CreateIndex
CREATE INDEX "idx_upload_metadata_uploaded_by_id" ON "upload_metadata"("uploaded_by_id");

-- AddForeignKey
ALTER TABLE "upload_metadata" ADD CONSTRAINT "upload_metadata_project_id_fkey" FOREIGN KEY ("project_id") REFERENCES "projects"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "upload_metadata" ADD CONSTRAINT "upload_metadata_uploaded_by_id_fkey" FOREIGN KEY ("uploaded_by_id") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;
