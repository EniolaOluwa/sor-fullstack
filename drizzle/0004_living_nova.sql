CREATE TYPE "public"."testimony_kind" AS ENUM('text', 'video');--> statement-breakpoint
CREATE TABLE "testimonies" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"event_id" uuid NOT NULL,
	"kind" "testimony_kind" NOT NULL,
	"author_name" text,
	"body" text,
	"video_url" text,
	"video_public_id" text,
	"video_duration_seconds" integer,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "visits" ADD COLUMN "country" text;--> statement-breakpoint
ALTER TABLE "visits" ADD COLUMN "region" text;--> statement-breakpoint
ALTER TABLE "visits" ADD COLUMN "city" text;--> statement-breakpoint
ALTER TABLE "testimonies" ADD CONSTRAINT "testimonies_event_id_events_id_fk" FOREIGN KEY ("event_id") REFERENCES "public"."events"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "testimonies_event_created_at_idx" ON "testimonies" USING btree ("event_id","created_at");--> statement-breakpoint
CREATE INDEX "visits_path_created_at_idx" ON "visits" USING btree ("path","created_at");