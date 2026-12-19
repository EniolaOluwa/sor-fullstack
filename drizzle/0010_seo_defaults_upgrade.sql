-- Safe one-time SEO copy upgrade for documents seeded before the keyword pass.
-- Each statement only touches a field when it still equals the original seed
-- value, so any CMS edit made by an owner is preserved.

-- Homepage meta
UPDATE "website_content"
SET "content" = jsonb_set(
		jsonb_set("content", '{meta,title}', to_jsonb($seo$DLCF Lugbe Region | Deeper Life Church Abuja$seo$::text)),
		'{meta,description}',
		to_jsonb($seo$DLCF Lugbe Region is a Deeper Life campus church in Abuja and home of Prayer Rain & Push Sunday. Plan your visit this Sunday — everyone is welcome.$seo$::text)
	),
	"updated_at" = now()
WHERE "key" = 'home'
	AND "content"->'meta'->>'title' = $old$DLCF Lugbe Region — Baze Church | Campus Church Abuja$old$
	AND "content"->'meta'->>'description' = $old$DLCF Lugbe Region is a campus church in Abuja and home of Prayer Rain and Push Sunday — serving DLCF Lugbe, DLCF Abuja and Baze Church.$old$;
--> statement-breakpoint

-- Plan a Visit meta + details copy
UPDATE "website_content"
SET "content" = jsonb_set(
		jsonb_set("content", '{meta,title}', to_jsonb($seo$Plan a Visit & Service Times | DLCF Lugbe, Abuja$seo$::text)),
		'{meta,description}',
		to_jsonb($seo$Planning your first visit to DLCF Lugbe Region? See Sunday service times, directions in Lugbe, Abuja and answers to common questions before you come.$seo$::text)
	),
	"updated_at" = now()
WHERE "key" = 'plan-a-visit'
	AND "content"->'meta'->>'title' = $old$Plan a Visit — DLCF Lugbe Region$old$
	AND "content"->'meta'->>'description' = $old$What to expect on your first Sunday at DLCF Lugbe Region in Abuja — service times, location, answers to common questions, and a warm welcome.$old$;
--> statement-breakpoint

UPDATE "website_content"
SET "content" = jsonb_set(
		"content",
		'{details,body}',
		to_jsonb($seo$We gather in Lugbe, Abuja every Sunday. Check our service times, use the map buttons for directions, or send us a message if you'd like help finding your way.$seo$::text)
	),
	"updated_at" = now()
WHERE "key" = 'plan-a-visit'
	AND "content"->'details'->>'body' = $old$We gather in Lugbe, Abuja. Use the map buttons for directions, or send us a message if you'd like help finding your way.$old$;
--> statement-breakpoint

-- About meta + hero eyebrow
UPDATE "website_content"
SET "content" = jsonb_set(
		jsonb_set("content", '{meta,title}', to_jsonb($seo$About DLCF Lugbe Region | Deeper Life Church Abuja$seo$::text)),
		'{meta,description}',
		to_jsonb($seo$Meet DLCF Lugbe Region, a Deeper Life campus church in Abuja. Learn what we believe, our values and how to connect with our church family.$seo$::text)
	),
	"updated_at" = now()
WHERE "key" = 'about'
	AND "content"->'meta'->>'title' = $old$About Us — DLCF Lugbe Region$old$
	AND "content"->'meta'->>'description' = $old$Meet DLCF Lugbe Region — a campus church in Abuja and home of Prayer Rain & Push Sunday, part of Deeper Life Bible Church.$old$;
--> statement-breakpoint

UPDATE "website_content"
SET "content" = jsonb_set("content", '{hero,eyebrow}', to_jsonb($seo$About DLCF Lugbe Region$seo$::text)),
	"updated_at" = now()
WHERE "key" = 'about'
	AND "content"->'hero'->>'eyebrow' = 'About Us';
--> statement-breakpoint

-- Ministries meta + hero eyebrow/body
UPDATE "website_content"
SET "content" = jsonb_set(
		jsonb_set("content", '{meta,title}', to_jsonb($seo$Ministries | Prayer Rain & Push Sunday | DLCF Lugbe$seo$::text)),
		'{meta,description}',
		to_jsonb($seo$Explore ministries at DLCF Lugbe Region: Prayer Rain, Push Sunday and Testimony. Find a place to pray, grow in God's Word and share your story.$seo$::text)
	),
	"updated_at" = now()
WHERE "key" = 'ministries'
	AND "content"->'meta'->>'title' = $old$Ministries — DLCF Lugbe Region$old$
	AND "content"->'meta'->>'description' = $old$Find your place at DLCF Lugbe Region. Explore Prayer Rain, Push Sunday, Testimony, and more ways to grow in God's Word.$old$;
--> statement-breakpoint

UPDATE "website_content"
SET "content" = jsonb_set(
		jsonb_set("content", '{hero,eyebrow}', to_jsonb($seo$DLCF Lugbe Ministries$seo$::text)),
		'{hero,body}',
		to_jsonb($seo$Ministry is simply people serving God together. At DLCF Lugbe Region in Abuja, here are three places to start.$seo$::text)
	),
	"updated_at" = now()
WHERE "key" = 'ministries'
	AND "content"->'hero'->>'eyebrow' = 'Ministries'
	AND "content"->'hero'->>'body' = $old$Ministry is simply people serving God together. At DLCF Lugbe Region, here are three places to start.$old$;
--> statement-breakpoint

-- Messages meta + hero eyebrow/body
UPDATE "website_content"
SET "content" = jsonb_set(
		jsonb_set("content", '{meta,title}', to_jsonb($seo$Messages & Sermons | DLCF Lugbe Region, Abuja$seo$::text)),
		'{meta,description}',
		to_jsonb($seo$Listen to Bible-based messages from DLCF Lugbe Region and explore Deeper Life sermons online. Be encouraged and strengthened in God's Word today.$seo$::text)
	),
	"updated_at" = now()
WHERE "key" = 'messages'
	AND "content"->'meta'->>'title' = $old$Messages — DLCF Lugbe Region$old$
	AND "content"->'meta'->>'description' = $old$Be strengthened by God's Word. Watch the latest message from DLCF Lugbe Region and explore biblical teaching from Deeper Life.$old$;
--> statement-breakpoint

UPDATE "website_content"
SET "content" = jsonb_set(
		jsonb_set("content", '{hero,eyebrow}', to_jsonb($seo$Messages & Sermons$seo$::text)),
		'{hero,body}',
		to_jsonb($seo$Take a moment to sit under sound, Bible teaching from DLCF Lugbe Region in Abuja that speaks to everyday life, faith, and spiritual growth.$seo$::text)
	),
	"updated_at" = now()
WHERE "key" = 'messages'
	AND "content"->'hero'->>'eyebrow' = 'Messages'
	AND "content"->'hero'->>'body' = $old$Take a moment to sit under sound, biblical teaching that speaks to everyday life, faith, and spiritual growth.$old$;
--> statement-breakpoint

-- Events meta + hero eyebrow/body
UPDATE "website_content"
SET "content" = jsonb_set(
		jsonb_set("content", '{meta,title}', to_jsonb($seo$Church Events in Lugbe, Abuja | DLCF Lugbe Region$seo$::text)),
		'{meta,description}',
		to_jsonb($seo$Find upcoming church events and weekly gatherings at DLCF Lugbe Region in Abuja — Prayer Rain, Push Sunday, special services and outreach.$seo$::text)
	),
	"updated_at" = now()
WHERE "key" = 'events'
	AND "content"->'meta'->>'title' = $old$Events — DLCF Lugbe Region$old$
	AND "content"->'meta'->>'description' = $old$Find out what's happening at DLCF Lugbe Region — weekly gatherings, upcoming events, and ways to connect in Abuja.$old$;
--> statement-breakpoint

UPDATE "website_content"
SET "content" = jsonb_set(
		jsonb_set("content", '{hero,eyebrow}', to_jsonb($seo$Church Events in Lugbe, Abuja$seo$::text)),
		'{hero,body}',
		to_jsonb($seo$From prayer and Sunday worship to special services and outreach, our church events in Lugbe, Abuja are a place to grow with us and get to know your church family.$seo$::text)
	),
	"updated_at" = now()
WHERE "key" = 'events'
	AND "content"->'hero'->>'eyebrow' = 'Events'
	AND "content"->'hero'->>'body' = $old$From prayer and Sunday worship to special services and outreach, come grow with us and get to know your church family.$old$;
--> statement-breakpoint

-- Giving meta + hero eyebrow/body
UPDATE "website_content"
SET "content" = jsonb_set(
		jsonb_set("content", '{meta,title}', to_jsonb($seo$Giving | DLCF Lugbe Region | Deeper Life Church$seo$::text)),
		'{meta,description}',
		to_jsonb($seo$Partner with DLCF Lugbe Region through giving. Find online giving, bank transfer details and in-person options to support the ministry in Abuja.$seo$::text)
	),
	"updated_at" = now()
WHERE "key" = 'giving'
	AND "content"->'meta'->>'title' = $old$Giving — DLCF Lugbe Region$old$
	AND "content"->'meta'->>'description' = $old$Partner with the ministry of DLCF Lugbe Region. Learn more about giving online, by bank transfer, or in person.$old$;
--> statement-breakpoint

UPDATE "website_content"
SET "content" = jsonb_set(
		jsonb_set("content", '{hero,eyebrow}', to_jsonb($seo$Giving to DLCF Lugbe$seo$::text)),
		'{hero,body}',
		to_jsonb($seo$Giving is an act of worship, not an entrance fee. Thank you for partnering with what God is doing through DLCF Lugbe Region in Abuja.$seo$::text)
	),
	"updated_at" = now()
WHERE "key" = 'giving'
	AND "content"->'hero'->>'eyebrow' = 'Giving'
	AND "content"->'hero'->>'body' = $old$Giving is an act of worship, not an entrance fee. Thank you for partnering with what God is doing through DLCF Lugbe Region.$old$;
