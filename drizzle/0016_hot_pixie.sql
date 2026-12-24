CREATE TYPE "public"."forum_author_label_kind" AS ENUM('first_name', 'last_name', 'registration_number');--> statement-breakpoint
CREATE TABLE "forum_login_tokens" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"token_hash" text NOT NULL,
	"registration_id" uuid NOT NULL,
	"expires_at" timestamp with time zone NOT NULL,
	"consumed_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "forum_login_tokens_token_hash_unique" UNIQUE("token_hash")
);
--> statement-breakpoint
CREATE TABLE "forum_posts" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"thread_id" uuid NOT NULL,
	"author_registration_id" uuid,
	"author_label" text NOT NULL,
	"author_label_kind" "forum_author_label_kind" NOT NULL,
	"body" text NOT NULL,
	"is_opening" boolean DEFAULT false NOT NULL,
	"is_hidden" boolean DEFAULT false NOT NULL,
	"hidden_at" timestamp with time zone,
	"hidden_by_cms_user_id" uuid,
	"edited_at" timestamp with time zone,
	"deleted_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "forum_reports" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"thread_id" uuid NOT NULL,
	"post_id" uuid,
	"reporter_registration_id" uuid,
	"reason" text NOT NULL,
	"resolved_at" timestamp with time zone,
	"resolved_by_cms_user_id" uuid,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "forum_threads" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"topic_id" uuid NOT NULL,
	"title" text NOT NULL,
	"author_registration_id" uuid,
	"author_label" text NOT NULL,
	"author_label_kind" "forum_author_label_kind" NOT NULL,
	"is_locked" boolean DEFAULT false NOT NULL,
	"is_hidden" boolean DEFAULT false NOT NULL,
	"hidden_at" timestamp with time zone,
	"hidden_by_cms_user_id" uuid,
	"author_deleted_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"last_activity_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "forum_topics" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" text NOT NULL,
	"slug" text NOT NULL,
	"description" text DEFAULT '' NOT NULL,
	"position" integer DEFAULT 0 NOT NULL,
	"is_archived" boolean DEFAULT false NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "forum_topics_slug_unique" UNIQUE("slug")
);
--> statement-breakpoint
ALTER TABLE "forum_login_tokens" ADD CONSTRAINT "forum_login_tokens_registration_id_gatekeeper_registrations_id_fk" FOREIGN KEY ("registration_id") REFERENCES "public"."gatekeeper_registrations"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "forum_posts" ADD CONSTRAINT "forum_posts_thread_id_forum_threads_id_fk" FOREIGN KEY ("thread_id") REFERENCES "public"."forum_threads"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "forum_posts" ADD CONSTRAINT "forum_posts_author_registration_id_gatekeeper_registrations_id_fk" FOREIGN KEY ("author_registration_id") REFERENCES "public"."gatekeeper_registrations"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "forum_posts" ADD CONSTRAINT "forum_posts_hidden_by_cms_user_id_cms_users_id_fk" FOREIGN KEY ("hidden_by_cms_user_id") REFERENCES "public"."cms_users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "forum_reports" ADD CONSTRAINT "forum_reports_thread_id_forum_threads_id_fk" FOREIGN KEY ("thread_id") REFERENCES "public"."forum_threads"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "forum_reports" ADD CONSTRAINT "forum_reports_post_id_forum_posts_id_fk" FOREIGN KEY ("post_id") REFERENCES "public"."forum_posts"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "forum_reports" ADD CONSTRAINT "forum_reports_reporter_registration_id_gatekeeper_registrations_id_fk" FOREIGN KEY ("reporter_registration_id") REFERENCES "public"."gatekeeper_registrations"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "forum_reports" ADD CONSTRAINT "forum_reports_resolved_by_cms_user_id_cms_users_id_fk" FOREIGN KEY ("resolved_by_cms_user_id") REFERENCES "public"."cms_users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "forum_threads" ADD CONSTRAINT "forum_threads_topic_id_forum_topics_id_fk" FOREIGN KEY ("topic_id") REFERENCES "public"."forum_topics"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "forum_threads" ADD CONSTRAINT "forum_threads_author_registration_id_gatekeeper_registrations_id_fk" FOREIGN KEY ("author_registration_id") REFERENCES "public"."gatekeeper_registrations"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "forum_threads" ADD CONSTRAINT "forum_threads_hidden_by_cms_user_id_cms_users_id_fk" FOREIGN KEY ("hidden_by_cms_user_id") REFERENCES "public"."cms_users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "forum_login_tokens_registration_idx" ON "forum_login_tokens" USING btree ("registration_id");--> statement-breakpoint
CREATE INDEX "forum_login_tokens_expiry_idx" ON "forum_login_tokens" USING btree ("expires_at");--> statement-breakpoint
CREATE INDEX "forum_posts_thread_created_idx" ON "forum_posts" USING btree ("thread_id","created_at");--> statement-breakpoint
CREATE INDEX "forum_posts_author_idx" ON "forum_posts" USING btree ("author_registration_id");--> statement-breakpoint
CREATE UNIQUE INDEX "forum_posts_one_opening_idx" ON "forum_posts" USING btree ("thread_id") WHERE "forum_posts"."is_opening" = true;--> statement-breakpoint
CREATE INDEX "forum_reports_thread_idx" ON "forum_reports" USING btree ("thread_id");--> statement-breakpoint
CREATE INDEX "forum_reports_post_idx" ON "forum_reports" USING btree ("post_id");--> statement-breakpoint
CREATE INDEX "forum_reports_resolved_idx" ON "forum_reports" USING btree ("resolved_at","created_at");--> statement-breakpoint
CREATE INDEX "forum_threads_topic_activity_idx" ON "forum_threads" USING btree ("topic_id","is_hidden","last_activity_at");--> statement-breakpoint
CREATE INDEX "forum_threads_activity_idx" ON "forum_threads" USING btree ("is_hidden","last_activity_at");--> statement-breakpoint
CREATE INDEX "forum_threads_author_idx" ON "forum_threads" USING btree ("author_registration_id");--> statement-breakpoint
INSERT INTO "forum_topics" ("name", "slug", "description", "position") VALUES
  ('Getting there', 'getting-there', 'Travel plans, buses, directions and pick-up points.', 0),
  ('Accommodation', 'accommodation', 'Rooms, roommates and what to bring for the stay.', 1),
  ('Meals', 'meals', 'Food, dietary needs and meal arrangements.', 2),
  ('Questions', 'questions', 'Ask the organisers and other guests about the retreat.', 3),
  ('Prayer', 'prayer', 'Share requests and encourage one another in prayer.', 4),
  ('General', 'general', 'Everything else worth talking about.', 5)
ON CONFLICT ("slug") DO NOTHING;
