-- CreateEnum
CREATE TYPE "UserRole" AS ENUM ('ADMIN', 'USER');

-- CreateEnum
CREATE TYPE "TestExecutionResult" AS ENUM ('PASSED', 'FAILED');

-- CreateTable
CREATE TABLE "users" (
    "id" UUID NOT NULL,
    "email" TEXT NOT NULL,
    "full_name" TEXT NOT NULL,
    "password" TEXT,
    "role" "UserRole" NOT NULL DEFAULT 'USER',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "users_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "projects" (
    "id" UUID NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "owner_id" UUID,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "projects_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "modules" (
    "id" UUID NOT NULL,
    "project_id" UUID NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "modules_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "requirements" (
    "id" UUID NOT NULL,
    "project_id" UUID NOT NULL,
    "module_id" UUID,
    "requirement_code" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT,
    "priority" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "requirements_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "test_cases" (
    "id" UUID NOT NULL,
    "project_id" UUID NOT NULL,
    "module_id" UUID,
    "requirement_id" UUID,
    "test_case_code" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "priority" TEXT,
    "status" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "test_cases_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "test_execution_reports" (
    "id" UUID NOT NULL,
    "project_id" UUID NOT NULL,
    "module_id" UUID,
    "test_case_id" UUID,
    "test_case_code" TEXT NOT NULL,
    "execution_date" TIMESTAMP(3),
    "result" "TestExecutionResult" NOT NULL,
    "executed_by" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "test_execution_reports_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "bugs" (
    "id" UUID NOT NULL,
    "project_id" UUID NOT NULL,
    "module_id" UUID,
    "bug_code" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "severity" TEXT,
    "status" TEXT,
    "found_phase" TEXT,
    "escaped_to_production" BOOLEAN NOT NULL DEFAULT false,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "bugs_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "code_coverages" (
    "id" UUID NOT NULL,
    "project_id" UUID NOT NULL,
    "module_id" UUID NOT NULL,
    "statement_coverage" DOUBLE PRECISION,
    "branch_coverage" DOUBLE PRECISION,
    "function_coverage" DOUBLE PRECISION,
    "line_coverage" DOUBLE PRECISION,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "code_coverages_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "metric_results" (
    "id" UUID NOT NULL,
    "project_id" UUID NOT NULL,
    "test_case_execution_rate" DOUBLE PRECISION,
    "test_pass_rate" DOUBLE PRECISION,
    "test_fail_rate" DOUBLE PRECISION,
    "defect_detection_percentage" DOUBLE PRECISION,
    "defect_leakage_rate" DOUBLE PRECISION,
    "requirement_coverage" DOUBLE PRECISION,
    "code_coverage" DOUBLE PRECISION,
    "test_case_coverage" DOUBLE PRECISION,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "metric_results_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ai_analysis_results" (
    "id" UUID NOT NULL,
    "project_id" UUID NOT NULL,
    "summary" TEXT,
    "risk_areas" JSONB,
    "weak_test_areas" JSONB,
    "suggested_test_cases" JSONB,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ai_analysis_results_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "users_email_key" ON "users"("email");

-- CreateIndex
CREATE INDEX "idx_projects_owner_id" ON "projects"("owner_id");

-- CreateIndex
CREATE INDEX "idx_modules_project_id" ON "modules"("project_id");

-- CreateIndex
CREATE UNIQUE INDEX "uq_modules_project_id_name" ON "modules"("project_id", "name");

-- CreateIndex
CREATE INDEX "idx_requirements_project_id" ON "requirements"("project_id");

-- CreateIndex
CREATE INDEX "idx_requirements_module_id" ON "requirements"("module_id");

-- CreateIndex
CREATE UNIQUE INDEX "uq_requirements_project_id_requirement_code" ON "requirements"("project_id", "requirement_code");

-- CreateIndex
CREATE INDEX "idx_test_cases_project_id" ON "test_cases"("project_id");

-- CreateIndex
CREATE INDEX "idx_test_cases_module_id" ON "test_cases"("module_id");

-- CreateIndex
CREATE INDEX "idx_test_cases_requirement_id" ON "test_cases"("requirement_id");

-- CreateIndex
CREATE UNIQUE INDEX "uq_test_cases_project_id_test_case_code" ON "test_cases"("project_id", "test_case_code");

-- CreateIndex
CREATE INDEX "idx_test_execution_reports_project_id" ON "test_execution_reports"("project_id");

-- CreateIndex
CREATE INDEX "idx_test_execution_reports_module_id" ON "test_execution_reports"("module_id");

-- CreateIndex
CREATE INDEX "idx_test_execution_reports_test_case_id" ON "test_execution_reports"("test_case_id");

-- CreateIndex
CREATE INDEX "idx_bugs_project_id" ON "bugs"("project_id");

-- CreateIndex
CREATE INDEX "idx_bugs_module_id" ON "bugs"("module_id");

-- CreateIndex
CREATE UNIQUE INDEX "uq_bugs_project_id_bug_code" ON "bugs"("project_id", "bug_code");

-- CreateIndex
CREATE INDEX "idx_code_coverages_project_id" ON "code_coverages"("project_id");

-- CreateIndex
CREATE INDEX "idx_code_coverages_module_id" ON "code_coverages"("module_id");

-- CreateIndex
CREATE INDEX "idx_metric_results_project_id" ON "metric_results"("project_id");

-- CreateIndex
CREATE INDEX "idx_ai_analysis_results_project_id" ON "ai_analysis_results"("project_id");

-- AddForeignKey
ALTER TABLE "projects" ADD CONSTRAINT "projects_owner_id_fkey" FOREIGN KEY ("owner_id") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "modules" ADD CONSTRAINT "modules_project_id_fkey" FOREIGN KEY ("project_id") REFERENCES "projects"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "requirements" ADD CONSTRAINT "requirements_project_id_fkey" FOREIGN KEY ("project_id") REFERENCES "projects"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "requirements" ADD CONSTRAINT "requirements_module_id_fkey" FOREIGN KEY ("module_id") REFERENCES "modules"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "test_cases" ADD CONSTRAINT "test_cases_project_id_fkey" FOREIGN KEY ("project_id") REFERENCES "projects"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "test_cases" ADD CONSTRAINT "test_cases_module_id_fkey" FOREIGN KEY ("module_id") REFERENCES "modules"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "test_cases" ADD CONSTRAINT "test_cases_requirement_id_fkey" FOREIGN KEY ("requirement_id") REFERENCES "requirements"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "test_execution_reports" ADD CONSTRAINT "test_execution_reports_project_id_fkey" FOREIGN KEY ("project_id") REFERENCES "projects"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "test_execution_reports" ADD CONSTRAINT "test_execution_reports_module_id_fkey" FOREIGN KEY ("module_id") REFERENCES "modules"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "test_execution_reports" ADD CONSTRAINT "test_execution_reports_test_case_id_fkey" FOREIGN KEY ("test_case_id") REFERENCES "test_cases"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "bugs" ADD CONSTRAINT "bugs_project_id_fkey" FOREIGN KEY ("project_id") REFERENCES "projects"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "bugs" ADD CONSTRAINT "bugs_module_id_fkey" FOREIGN KEY ("module_id") REFERENCES "modules"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "code_coverages" ADD CONSTRAINT "code_coverages_project_id_fkey" FOREIGN KEY ("project_id") REFERENCES "projects"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "code_coverages" ADD CONSTRAINT "code_coverages_module_id_fkey" FOREIGN KEY ("module_id") REFERENCES "modules"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "metric_results" ADD CONSTRAINT "metric_results_project_id_fkey" FOREIGN KEY ("project_id") REFERENCES "projects"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ai_analysis_results" ADD CONSTRAINT "ai_analysis_results_project_id_fkey" FOREIGN KEY ("project_id") REFERENCES "projects"("id") ON DELETE CASCADE ON UPDATE CASCADE;
