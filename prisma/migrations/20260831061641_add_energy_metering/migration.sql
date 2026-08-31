-- CreateEnum
CREATE TYPE "EnergyType" AS ENUM ('ELECTRICITY', 'WATER', 'GAS', 'STEAM', 'FUEL', 'OTHER');

-- CreateTable
CREATE TABLE "energy_meters" (
    "id" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "energy_type" "EnergyType" NOT NULL,
    "unit" TEXT NOT NULL,
    "equipment_id" TEXT,
    "area" TEXT,
    "multiplier" DECIMAL(14,4) NOT NULL DEFAULT 1,
    "active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "deleted_at" TIMESTAMP(3),

    CONSTRAINT "energy_meters_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "energy_readings" (
    "id" TEXT NOT NULL,
    "meter_id" TEXT NOT NULL,
    "reading_at" TIMESTAMP(3) NOT NULL,
    "value" DECIMAL(18,4) NOT NULL,
    "consumption" DECIMAL(18,4),
    "note" TEXT,
    "recorded_by_id" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "energy_readings_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "energy_meters_code_key" ON "energy_meters"("code");

-- CreateIndex
CREATE INDEX "energy_meters_energy_type_active_idx" ON "energy_meters"("energy_type", "active");

-- CreateIndex
CREATE INDEX "energy_readings_meter_id_reading_at_idx" ON "energy_readings"("meter_id", "reading_at");

-- CreateIndex
CREATE UNIQUE INDEX "energy_readings_meter_id_reading_at_key" ON "energy_readings"("meter_id", "reading_at");

-- AddForeignKey
ALTER TABLE "energy_meters" ADD CONSTRAINT "energy_meters_equipment_id_fkey" FOREIGN KEY ("equipment_id") REFERENCES "equipment"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "energy_readings" ADD CONSTRAINT "energy_readings_meter_id_fkey" FOREIGN KEY ("meter_id") REFERENCES "energy_meters"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "energy_readings" ADD CONSTRAINT "energy_readings_recorded_by_id_fkey" FOREIGN KEY ("recorded_by_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
