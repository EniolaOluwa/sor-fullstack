ALTER TABLE "gatekeeper_registrations" ALTER COLUMN "bible_study_group" DROP NOT NULL;--> statement-breakpoint
UPDATE "gatekeeper_registrations" SET "bible_study_group" = NULL WHERE "group" = 'invitee';
