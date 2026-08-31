-- CreateEnum
CREATE TYPE "AttachmentCategory" AS ENUM ('DOCUMENT', 'BEFORE', 'DURING', 'AFTER');

-- CreateEnum
CREATE TYPE "RootCauseMethod" AS ENUM ('FIVE_WHY', 'FOUR_M', 'ELECTRICAL', 'OTHER');

-- CreateEnum
CREATE TYPE "TaskCostType" AS ENUM ('LABOR', 'CONTRACTOR', 'OTHER');

-- AlterTable
ALTER TABLE "task_attachments" ADD COLUMN     "caption" TEXT,
ADD COLUMN     "category" "AttachmentCategory" NOT NULL DEFAULT 'DOCUMENT',
ADD COLUMN     "uploaded_by_id" TEXT;

-- CreateTable
CREATE TABLE "task_work_logs" (
    "id" TEXT NOT NULL,
    "task_id" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "started_at" TIMESTAMP(3),
    "ended_at" TIMESTAMP(3),
    "duration_minutes" INTEGER,
    "work_description" TEXT NOT NULL,
    "problem_found" TEXT,
    "root_cause" TEXT,
    "action_taken" TEXT,
    "recommendation" TEXT,
    "manpower" INTEGER NOT NULL DEFAULT 1,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "deleted_at" TIMESTAMP(3),

    CONSTRAINT "task_work_logs_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "root_cause_analyses" (
    "id" TEXT NOT NULL,
    "task_id" TEXT NOT NULL,
    "created_by_id" TEXT NOT NULL,
    "method" "RootCauseMethod" NOT NULL,
    "problem_statement" TEXT NOT NULL,
    "analysis" TEXT,
    "why1" TEXT,
    "why2" TEXT,
    "why3" TEXT,
    "why4" TEXT,
    "why5" TEXT,
    "man" TEXT,
    "machine" TEXT,
    "method_detail" TEXT,
    "material" TEXT,
    "electrical_data" JSONB,
    "root_cause" TEXT NOT NULL,
    "corrective_action" TEXT,
    "preventive_action" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "root_cause_analyses_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "task_spare_parts" (
    "id" TEXT NOT NULL,
    "task_id" TEXT NOT NULL,
    "recorded_by_id" TEXT NOT NULL,
    "part_number" TEXT,
    "part_name" TEXT NOT NULL,
    "quantity" DECIMAL(12,3) NOT NULL,
    "unit" TEXT NOT NULL,
    "unit_cost" DECIMAL(14,2) NOT NULL DEFAULT 0,
    "supplier" TEXT,
    "remark" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "task_spare_parts_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "task_costs" (
    "id" TEXT NOT NULL,
    "task_id" TEXT NOT NULL,
    "recorded_by_id" TEXT NOT NULL,
    "type" "TaskCostType" NOT NULL,
    "amount" DECIMAL(14,2) NOT NULL,
    "contractor_name" TEXT,
    "description" TEXT,
    "reference" TEXT,
    "remark" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "task_costs_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "task_work_logs_task_id_created_at_idx" ON "task_work_logs"("task_id", "created_at");

-- CreateIndex
CREATE INDEX "root_cause_analyses_task_id_created_at_idx" ON "root_cause_analyses"("task_id", "created_at");

-- CreateIndex
CREATE INDEX "task_spare_parts_task_id_idx" ON "task_spare_parts"("task_id");

-- CreateIndex
CREATE INDEX "task_costs_task_id_idx" ON "task_costs"("task_id");

-- AddForeignKey
ALTER TABLE "task_attachments" ADD CONSTRAINT "task_attachments_uploaded_by_id_fkey" FOREIGN KEY ("uploaded_by_id") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "task_work_logs" ADD CONSTRAINT "task_work_logs_task_id_fkey" FOREIGN KEY ("task_id") REFERENCES "tasks"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "task_work_logs" ADD CONSTRAINT "task_work_logs_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "root_cause_analyses" ADD CONSTRAINT "root_cause_analyses_task_id_fkey" FOREIGN KEY ("task_id") REFERENCES "tasks"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "root_cause_analyses" ADD CONSTRAINT "root_cause_analyses_created_by_id_fkey" FOREIGN KEY ("created_by_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "task_spare_parts" ADD CONSTRAINT "task_spare_parts_task_id_fkey" FOREIGN KEY ("task_id") REFERENCES "tasks"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "task_spare_parts" ADD CONSTRAINT "task_spare_parts_recorded_by_id_fkey" FOREIGN KEY ("recorded_by_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "task_costs" ADD CONSTRAINT "task_costs_task_id_fkey" FOREIGN KEY ("task_id") REFERENCES "tasks"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "task_costs" ADD CONSTRAINT "task_costs_recorded_by_id_fkey" FOREIGN KEY ("recorded_by_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
