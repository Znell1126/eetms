CREATE TYPE "WorkShiftType" AS ENUM ('MORNING', 'AFTERNOON', 'NIGHT', 'OFF', 'LEAVE');
CREATE TABLE "work_shifts" (
    "id" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "shift_date" DATE NOT NULL,
    "shift" "WorkShiftType" NOT NULL,
    "start_time" TEXT,
    "end_time" TEXT,
    "note" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "work_shifts_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "work_shifts_user_id_shift_date_key" ON "work_shifts"("user_id", "shift_date");
CREATE INDEX "work_shifts_shift_date_shift_idx" ON "work_shifts"("shift_date", "shift");
ALTER TABLE "work_shifts" ADD CONSTRAINT "work_shifts_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
