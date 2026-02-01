-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "public";

-- CreateTable
CREATE TABLE "public"."bookings" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "user_id" UUID,
    "clinic_id" UUID,
    "service_id" UUID,
    "patient_name" TEXT NOT NULL,
    "patient_phone" TEXT NOT NULL,
    "gender" TEXT,
    "age" INTEGER,
    "symptoms" TEXT,
    "booking_time" TIMESTAMP(6) NOT NULL,
    "doctor_id" UUID,
    "assigned_by" UUID,
    "staff_note" TEXT,
    "status" VARCHAR(50) DEFAULT 'pending',
    "created_at" TIMESTAMP(6) DEFAULT CURRENT_TIMESTAMP,
    "display_id" TEXT,
    "address" TEXT,
    "medical_history" TEXT,
    "allergies" TEXT,
    "blood_type" VARCHAR(10),
    "updated_at" TIMESTAMP(6) DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "bookings_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."clinics" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "name" TEXT NOT NULL,
    "address" TEXT,
    "email" TEXT NOT NULL,
    "phone" TEXT NOT NULL,
    "image_url" TEXT,
    "description" TEXT,
    "created_at" TIMESTAMP(6) DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "clinics_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."comparison_records" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "timestamp" TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "ai_results" JSONB NOT NULL,
    "doctor_results" JSONB NOT NULL,
    "comparison" JSONB NOT NULL,
    "match_score" REAL NOT NULL,
    "case_id" TEXT,
    "session_id" UUID,
    "medical_record_id" UUID,
    "created_at" TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "comparison_records_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."doctor_schedules" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "doctor_id" UUID NOT NULL,
    "date" DATE NOT NULL,
    "shift_name" TEXT,
    "start_time" TIME(6) NOT NULL,
    "end_time" TIME(6) NOT NULL,
    "max_patients" INTEGER DEFAULT 10,
    "is_available" BOOLEAN DEFAULT true,
    "created_at" TIMESTAMP(6) DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "doctor_schedules_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."doctor_services" (
    "doctor_id" UUID NOT NULL,
    "service_id" UUID NOT NULL,

    CONSTRAINT "doctor_services_pkey" PRIMARY KEY ("doctor_id","service_id")
);

-- CreateTable
CREATE TABLE "public"."doctors" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "user_id" UUID,
    "clinic_id" UUID,
    "specialty" TEXT NOT NULL,
    "degree" TEXT,
    "price_per_slot" INTEGER,
    "bio" TEXT,
    "is_available" BOOLEAN DEFAULT true,
    "created_at" TIMESTAMP(6) DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "doctors_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."examination_sessions" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "patient_id" UUID,
    "appointment_id" UUID,
    "visit_number" INTEGER NOT NULL,
    "chief_complaint" TEXT,
    "visit_id" VARCHAR(100),
    "status" VARCHAR(50) NOT NULL DEFAULT 'active',
    "created_at" TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "booking_id" UUID,

    CONSTRAINT "examination_sessions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."medical_records" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "booking_id" UUID,
    "diagnosis" TEXT NOT NULL,
    "prescription" TEXT,
    "doctor_notes" TEXT,
    "created_at" TIMESTAMP(6) DEFAULT CURRENT_TIMESTAMP,
    "session_id" UUID,
    "subjective" TEXT,
    "objective" TEXT,
    "assessment" TEXT,
    "plan" TEXT,
    "icd_codes" JSONB,
    "status" VARCHAR(50) NOT NULL DEFAULT 'draft',
    "updated_at" TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "medical_records_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."payments" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "booking_id" UUID,
    "amount" INTEGER NOT NULL,
    "method" VARCHAR(50) DEFAULT 'banking',
    "status" VARCHAR(50) DEFAULT 'pending',
    "transaction_code" TEXT,
    "cashier_id" UUID,
    "payment_date" TIMESTAMP(6),
    "created_at" TIMESTAMP(6) DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "payments_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."services" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "name" TEXT NOT NULL,
    "description" TEXT,
    "price" INTEGER NOT NULL,
    "duration_minutes" INTEGER DEFAULT 30,
    "created_at" TIMESTAMP(6) DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "services_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."users" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "name" VARCHAR(255) NOT NULL,
    "phone" TEXT,
    "email" TEXT NOT NULL,
    "password" TEXT,
    "role" VARCHAR(50) DEFAULT 'patient',
    "avatar_url" TEXT,
    "is_active" BOOLEAN DEFAULT true,
    "created_at" TIMESTAMP(6) DEFAULT CURRENT_TIMESTAMP,
    "provider" TEXT NOT NULL DEFAULT 'credentials',
    "provider_id" TEXT,
    "display_id" TEXT,
    "birth_date" DATE,
    "gender" VARCHAR(20),
    "address" TEXT,
    "medical_history" TEXT,
    "allergies" TEXT,
    "blood_type" VARCHAR(10),
    "external_patient_id" VARCHAR(100),
    "updated_at" TIMESTAMPTZ(6),

    CONSTRAINT "users_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "bookings_display_id_key" ON "public"."bookings"("display_id" ASC);

-- CreateIndex
CREATE INDEX "idx_bookings_display_id" ON "public"."bookings"("display_id" ASC);

-- CreateIndex
CREATE UNIQUE INDEX "clinics_email_key" ON "public"."clinics"("email" ASC);

-- CreateIndex
CREATE UNIQUE INDEX "clinics_phone_key" ON "public"."clinics"("phone" ASC);

-- CreateIndex
CREATE INDEX "idx_comparison_records_created_at" ON "public"."comparison_records"("created_at" DESC);

-- CreateIndex
CREATE INDEX "idx_comparison_records_match_score" ON "public"."comparison_records"("match_score" ASC);

-- CreateIndex
CREATE INDEX "idx_comparison_records_session_id" ON "public"."comparison_records"("session_id" ASC);

-- CreateIndex
CREATE INDEX "doctor_schedules_idx_date_doctor" ON "public"."doctor_schedules"("date" ASC, "doctor_id" ASC);

-- CreateIndex
CREATE UNIQUE INDEX "unique_doctor_schedule_slot" ON "public"."doctor_schedules"("doctor_id" ASC, "date" ASC, "start_time" ASC);

-- CreateIndex
CREATE INDEX "idx_examination_sessions_booking_id" ON "public"."examination_sessions"("booking_id" ASC);

-- CreateIndex
CREATE INDEX "idx_examination_sessions_created_at" ON "public"."examination_sessions"("created_at" DESC);

-- CreateIndex
CREATE INDEX "idx_examination_sessions_patient_id" ON "public"."examination_sessions"("patient_id" ASC);

-- CreateIndex
CREATE INDEX "idx_examination_sessions_status" ON "public"."examination_sessions"("status" ASC);

-- CreateIndex
CREATE INDEX "idx_medical_records_icd_codes" ON "public"."medical_records" USING GIN ("icd_codes" jsonb_ops);

-- CreateIndex
CREATE INDEX "idx_medical_records_session_id" ON "public"."medical_records"("session_id" ASC);

-- CreateIndex
CREATE INDEX "idx_medical_records_status" ON "public"."medical_records"("status" ASC);

-- CreateIndex
CREATE UNIQUE INDEX "medical_records_booking_id_key" ON "public"."medical_records"("booking_id" ASC);

-- CreateIndex
CREATE UNIQUE INDEX "payments_booking_id_key" ON "public"."payments"("booking_id" ASC);

-- CreateIndex
CREATE UNIQUE INDEX "services_name_key" ON "public"."services"("name" ASC);

-- CreateIndex
CREATE INDEX "idx_users_display_id" ON "public"."users"("display_id" ASC);

-- CreateIndex
CREATE INDEX "idx_users_email" ON "public"."users"("email" ASC);

-- CreateIndex
CREATE INDEX "idx_users_phone" ON "public"."users"("phone" ASC);

-- CreateIndex
CREATE INDEX "idx_users_role" ON "public"."users"("role" ASC);

-- CreateIndex
CREATE UNIQUE INDEX "users_display_id_key" ON "public"."users"("display_id" ASC);

-- CreateIndex
CREATE INDEX "users_email_index" ON "public"."users"("email" ASC);

-- CreateIndex
CREATE UNIQUE INDEX "users_phone_key" ON "public"."users"("phone" ASC);

-- CreateIndex
CREATE UNIQUE INDEX "users_provider_unique" ON "public"."users"("provider" ASC, "provider_id" ASC);

-- AddForeignKey
ALTER TABLE "public"."bookings" ADD CONSTRAINT "bookings_assigned_by_fkey" FOREIGN KEY ("assigned_by") REFERENCES "public"."users"("id") ON DELETE SET NULL ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "public"."bookings" ADD CONSTRAINT "bookings_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE CASCADE ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "public"."bookings" ADD CONSTRAINT "fk_bookings_clinic_id_clinics_id" FOREIGN KEY ("clinic_id") REFERENCES "public"."clinics"("id") ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "public"."bookings" ADD CONSTRAINT "fk_bookings_doctor_id_doctors_id" FOREIGN KEY ("doctor_id") REFERENCES "public"."doctors"("id") ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "public"."bookings" ADD CONSTRAINT "fk_bookings_service_id_services_id" FOREIGN KEY ("service_id") REFERENCES "public"."services"("id") ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "public"."comparison_records" ADD CONSTRAINT "comparison_records_medical_record_id_fkey" FOREIGN KEY ("medical_record_id") REFERENCES "public"."medical_records"("id") ON DELETE CASCADE ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "public"."comparison_records" ADD CONSTRAINT "comparison_records_session_id_fkey" FOREIGN KEY ("session_id") REFERENCES "public"."examination_sessions"("id") ON DELETE CASCADE ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "public"."doctor_schedules" ADD CONSTRAINT "fk_doctor_schedules_doctor_id_doctors_id" FOREIGN KEY ("doctor_id") REFERENCES "public"."doctors"("id") ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "public"."doctor_services" ADD CONSTRAINT "doctor_services_doctor_id_fkey" FOREIGN KEY ("doctor_id") REFERENCES "public"."doctors"("id") ON DELETE CASCADE ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "public"."doctor_services" ADD CONSTRAINT "doctor_services_service_id_fkey" FOREIGN KEY ("service_id") REFERENCES "public"."services"("id") ON DELETE CASCADE ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "public"."doctors" ADD CONSTRAINT "doctors_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE CASCADE ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "public"."doctors" ADD CONSTRAINT "fk_doctors_clinic_id_clinics_id" FOREIGN KEY ("clinic_id") REFERENCES "public"."clinics"("id") ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "public"."examination_sessions" ADD CONSTRAINT "examination_sessions_booking_id_fkey" FOREIGN KEY ("booking_id") REFERENCES "public"."bookings"("id") ON DELETE CASCADE ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "public"."examination_sessions" ADD CONSTRAINT "examination_sessions_patient_id_fkey" FOREIGN KEY ("patient_id") REFERENCES "public"."users"("id") ON DELETE CASCADE ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "public"."medical_records" ADD CONSTRAINT "fk_medical_records_booking_id_bookings_id" FOREIGN KEY ("booking_id") REFERENCES "public"."bookings"("id") ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "public"."payments" ADD CONSTRAINT "fk_payments_booking_id_bookings_id" FOREIGN KEY ("booking_id") REFERENCES "public"."bookings"("id") ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "public"."payments" ADD CONSTRAINT "payments_cashier_id_fkey" FOREIGN KEY ("cashier_id") REFERENCES "public"."users"("id") ON DELETE SET NULL ON UPDATE NO ACTION;

