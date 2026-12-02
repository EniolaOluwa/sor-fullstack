CREATE TABLE "testimony_visits" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"visitor_id" uuid NOT NULL,
	"path" text NOT NULL,
	"device_type" text NOT NULL,
	"os" text,
	"browser" text,
	"user_agent" text,
	"country" text,
	"region" text,
	"city" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "testimonies" DROP CONSTRAINT "testimonies_event_id_events_id_fk";
--> statement-breakpoint
DROP INDEX "testimonies_event_created_at_idx";--> statement-breakpoint
DROP INDEX "visits_path_created_at_idx";--> statement-breakpoint
CREATE INDEX "testimony_visits_created_at_idx" ON "testimony_visits" USING btree ("created_at");--> statement-breakpoint
CREATE INDEX "testimony_visits_visitor_idx" ON "testimony_visits" USING btree ("visitor_id");--> statement-breakpoint
CREATE INDEX "testimonies_created_at_idx" ON "testimonies" USING btree ("created_at");--> statement-breakpoint
ALTER TABLE "testimonies" DROP COLUMN "event_id";--> statement-breakpoint
ALTER TABLE "visits" DROP COLUMN "country";--> statement-breakpoint
ALTER TABLE "visits" DROP COLUMN "region";--> statement-breakpoint
ALTER TABLE "visits" DROP COLUMN "city";