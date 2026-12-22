WITH "ranked" AS (
	SELECT "id", ((((row_number() OVER (ORDER BY "created_at", "id")) - 1) % 8) + 1)::smallint AS "group_number"
	FROM "gatekeeper_registrations"
)
UPDATE "gatekeeper_registrations" AS "registration"
SET "bible_study_group" = "ranked"."group_number"
FROM "ranked"
WHERE "registration"."id" = "ranked"."id";--> statement-breakpoint
ALTER TABLE "gatekeeper_registrations" ALTER COLUMN "bible_study_group" SET NOT NULL;
