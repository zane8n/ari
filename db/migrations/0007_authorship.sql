ALTER TABLE "trip_checkins" DROP CONSTRAINT "trip_checkins_trip_id_day_pk";--> statement-breakpoint
ALTER TABLE "expenses" ADD COLUMN "author" text;--> statement-breakpoint
ALTER TABLE "itinerary_events" ADD COLUMN "author" text;--> statement-breakpoint
ALTER TABLE "trip_checkins" ADD COLUMN "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL;--> statement-breakpoint
ALTER TABLE "trip_checkins" ADD COLUMN "author" text;--> statement-breakpoint
CREATE UNIQUE INDEX "trip_checkins_trip_day_author_idx" ON "trip_checkins" USING btree ("trip_id","day","author");