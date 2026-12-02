CREATE TABLE "testimony_programs" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" text NOT NULL,
	"is_active" boolean DEFAULT true NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "testimony_programs_name_unique" UNIQUE("name")
);
--> statement-breakpoint
ALTER TABLE "testimonies" ADD COLUMN "program_id" uuid;--> statement-breakpoint
CREATE INDEX "testimony_programs_created_at_idx" ON "testimony_programs" USING btree ("created_at");--> statement-breakpoint
ALTER TABLE "testimonies" ADD CONSTRAINT "testimonies_program_id_testimony_programs_id_fk" FOREIGN KEY ("program_id") REFERENCES "public"."testimony_programs"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "testimonies_program_idx" ON "testimonies" USING btree ("program_id");