-- AlterTable
ALTER TABLE "tasks" ADD COLUMN     "pm_plan_id" TEXT;

-- CreateTable
CREATE TABLE "preventive_maintenance_plans" (
    "id" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "equipment_id" TEXT NOT NULL,
    "frequency_days" INTEGER NOT NULL,
    "next_due_at" TIMESTAMP(3) NOT NULL,
    "estimated_minutes" INTEGER,
    "checklist" JSONB NOT NULL,
    "active" BOOLEAN NOT NULL DEFAULT true,
    "created_by_id" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "deleted_at" TIMESTAMP(3),

    CONSTRAINT "preventive_maintenance_plans_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "preventive_maintenance_plans_code_key" ON "preventive_maintenance_plans"("code");

-- CreateIndex
CREATE INDEX "preventive_maintenance_plans_next_due_at_active_idx" ON "preventive_maintenance_plans"("next_due_at", "active");

-- CreateIndex
CREATE INDEX "preventive_maintenance_plans_equipment_id_idx" ON "preventive_maintenance_plans"("equipment_id");

-- CreateIndex
CREATE INDEX "tasks_pm_plan_id_idx" ON "tasks"("pm_plan_id");

-- AddForeignKey
ALTER TABLE "tasks" ADD CONSTRAINT "tasks_pm_plan_id_fkey" FOREIGN KEY ("pm_plan_id") REFERENCES "preventive_maintenance_plans"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "preventive_maintenance_plans" ADD CONSTRAINT "preventive_maintenance_plans_equipment_id_fkey" FOREIGN KEY ("equipment_id") REFERENCES "equipment"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "preventive_maintenance_plans" ADD CONSTRAINT "preventive_maintenance_plans_created_by_id_fkey" FOREIGN KEY ("created_by_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
