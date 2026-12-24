ALTER TYPE "public"."gatekeeper_sms_status" ADD VALUE 'sending' BEFORE 'accepted';--> statement-breakpoint
ALTER TABLE "gatekeeper_registrations" ADD COLUMN "bible_study_group" smallint;--> statement-breakpoint
WITH "ranked" AS (
	SELECT "id", row_number() OVER (ORDER BY "created_at", "id") AS "position"
	FROM "gatekeeper_registrations"
)
UPDATE "gatekeeper_registrations" AS "registration"
SET "bible_study_group" = (((("ranked"."position" - 1) % 8) + 1)::smallint)
FROM "ranked"
WHERE "registration"."id" = "ranked"."id";--> statement-breakpoint
ALTER TABLE "gatekeeper_registrations" ALTER COLUMN "bible_study_group" SET NOT NULL;--> statement-breakpoint
ALTER TABLE "gatekeeper_registrations" ADD COLUMN "group_sms_status" "gatekeeper_sms_status";--> statement-breakpoint
ALTER TABLE "gatekeeper_registrations" ADD COLUMN "group_sms_message_id" text;--> statement-breakpoint
ALTER TABLE "gatekeeper_registrations" ADD COLUMN "group_sms_error" text;--> statement-breakpoint
ALTER TABLE "gatekeeper_registrations" ADD COLUMN "group_sms_attempts" integer DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE "gatekeeper_registrations" ADD COLUMN "group_sms_sent_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "gatekeeper_registrations" ADD COLUMN "group_sms_claimed_at" timestamp with time zone;--> statement-breakpoint
CREATE INDEX "gatekeeper_registrations_bible_group_idx" ON "gatekeeper_registrations" USING btree ("bible_study_group");--> statement-breakpoint
CREATE INDEX "gatekeeper_registrations_group_sms_idx" ON "gatekeeper_registrations" USING btree ("group_sms_status");--> statement-breakpoint
ALTER TABLE "gatekeeper_registrations" ADD CONSTRAINT "gatekeeper_registrations_bible_study_group_check" CHECK ("gatekeeper_registrations"."bible_study_group" between 1 and 8);
