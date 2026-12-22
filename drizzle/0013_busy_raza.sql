CREATE TYPE "public"."gatekeeper_email_status" AS ENUM('pending', 'sending', 'accepted', 'failed', 'not_configured');--> statement-breakpoint
ALTER TABLE "gatekeeper_registrations" ADD COLUMN "email_status" "gatekeeper_email_status";--> statement-breakpoint
ALTER TABLE "gatekeeper_registrations" ADD COLUMN "email_message_id" text;--> statement-breakpoint
ALTER TABLE "gatekeeper_registrations" ADD COLUMN "email_error" text;--> statement-breakpoint
ALTER TABLE "gatekeeper_registrations" ADD COLUMN "email_attempts" integer DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE "gatekeeper_registrations" ADD COLUMN "email_sent_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "gatekeeper_registrations" ADD COLUMN "email_claimed_at" timestamp with time zone;--> statement-breakpoint
CREATE INDEX "gatekeeper_registrations_email_idx" ON "gatekeeper_registrations" USING btree ("email_status");