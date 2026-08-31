-- CreateTable
CREATE TABLE "enpi_indicators" (
    "id" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "meter_id" TEXT NOT NULL,
    "denominator_label" TEXT NOT NULL,
    "baseline_start" TIMESTAMP(3) NOT NULL,
    "baseline_end" TIMESTAMP(3) NOT NULL,
    "baseline_energy" DECIMAL(18,4) NOT NULL,
    "baseline_activity" DECIMAL(18,4) NOT NULL,
    "target_percent" DECIMAL(7,3),
    "active" BOOLEAN NOT NULL DEFAULT true,
    "created_by_id" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "deleted_at" TIMESTAMP(3),

    CONSTRAINT "enpi_indicators_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "significant_energy_uses" (
    "id" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "meter_id" TEXT,
    "equipment_id" TEXT,
    "annual_consumption" DECIMAL(18,4) NOT NULL,
    "share_percent" DECIMAL(7,3) NOT NULL,
    "improvement_plan" TEXT,
    "responsible" TEXT,
    "active" BOOLEAN NOT NULL DEFAULT true,
    "created_by_id" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "deleted_at" TIMESTAMP(3),

    CONSTRAINT "significant_energy_uses_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "enpi_indicators_code_key" ON "enpi_indicators"("code");

-- CreateIndex
CREATE INDEX "enpi_indicators_meter_id_active_idx" ON "enpi_indicators"("meter_id", "active");

-- CreateIndex
CREATE UNIQUE INDEX "significant_energy_uses_code_key" ON "significant_energy_uses"("code");

-- CreateIndex
CREATE INDEX "significant_energy_uses_active_share_percent_idx" ON "significant_energy_uses"("active", "share_percent");

-- AddForeignKey
ALTER TABLE "enpi_indicators" ADD CONSTRAINT "enpi_indicators_meter_id_fkey" FOREIGN KEY ("meter_id") REFERENCES "energy_meters"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "enpi_indicators" ADD CONSTRAINT "enpi_indicators_created_by_id_fkey" FOREIGN KEY ("created_by_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "significant_energy_uses" ADD CONSTRAINT "significant_energy_uses_meter_id_fkey" FOREIGN KEY ("meter_id") REFERENCES "energy_meters"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "significant_energy_uses" ADD CONSTRAINT "significant_energy_uses_equipment_id_fkey" FOREIGN KEY ("equipment_id") REFERENCES "equipment"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "significant_energy_uses" ADD CONSTRAINT "significant_energy_uses_created_by_id_fkey" FOREIGN KEY ("created_by_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
