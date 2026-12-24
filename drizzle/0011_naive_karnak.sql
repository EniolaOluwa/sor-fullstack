CREATE TYPE "public"."gatekeeper_group" AS ENUM('von', 'fha', 'aco', 'solid_rock', 'invitee', 'galadimawa');--> statement-breakpoint
CREATE TYPE "public"."gatekeeper_sex" AS ENUM('male', 'female');--> statement-breakpoint
CREATE TYPE "public"."gatekeeper_sms_status" AS ENUM('pending', 'accepted', 'failed', 'not_configured');--> statement-breakpoint
CREATE TABLE "gatekeeper_registrations" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"registration_number" text NOT NULL,
	"full_name" text NOT NULL,
	"sex" "gatekeeper_sex" NOT NULL,
	"group" "gatekeeper_group" NOT NULL,
	"campus" text NOT NULL,
	"phone" text NOT NULL,
	"email" text NOT NULL,
	"arrival_date" date NOT NULL,
	"card_token" text NOT NULL,
	"verify_token" text NOT NULL,
	"sms_status" "gatekeeper_sms_status" DEFAULT 'not_configured' NOT NULL,
	"sms_message_id" text,
	"sms_error" text,
	"sms_attempts" integer DEFAULT 0 NOT NULL,
	"sms_sent_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "gatekeeper_registrations_registration_number_unique" UNIQUE("registration_number"),
	CONSTRAINT "gatekeeper_registrations_phone_unique" UNIQUE("phone"),
	CONSTRAINT "gatekeeper_registrations_card_token_unique" UNIQUE("card_token"),
	CONSTRAINT "gatekeeper_registrations_verify_token_unique" UNIQUE("verify_token")
);
--> statement-breakpoint
CREATE INDEX "gatekeeper_registrations_arrival_idx" ON "gatekeeper_registrations" USING btree ("arrival_date");--> statement-breakpoint
CREATE INDEX "gatekeeper_registrations_group_idx" ON "gatekeeper_registrations" USING btree ("group");--> statement-breakpoint
CREATE INDEX "gatekeeper_registrations_created_idx" ON "gatekeeper_registrations" USING btree ("created_at");--> statement-breakpoint
CREATE INDEX "gatekeeper_registrations_sms_idx" ON "gatekeeper_registrations" USING btree ("sms_status");--> statement-breakpoint
-- Promote the existing primary admin to superadmin when no superadmin exists yet.
-- New deployments get this role from `yarn db:seed` instead.
UPDATE "users" SET "role" = 'superadmin' WHERE "id" = (SELECT "id" FROM "users" ORDER BY "created_at" ASC, "id" ASC LIMIT 1) AND NOT EXISTS (SELECT 1 FROM "users" WHERE "role" = 'superadmin');
