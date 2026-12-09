import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TABLE "offices_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"media_id" integer
  );
  
  CREATE TABLE "career_life_videos" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"url" varchar NOT NULL
  );
  
  CREATE TABLE "career_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"media_id" integer
  );
  
  ALTER TABLE "career_locales" ADD COLUMN "offices_title" varchar;
  ALTER TABLE "career_locales" ADD COLUMN "offices_lead" varchar;
  ALTER TABLE "career_locales" ADD COLUMN "life_title" varchar;
  ALTER TABLE "career_locales" ADD COLUMN "life_lead" varchar;
  ALTER TABLE "offices_rels" ADD CONSTRAINT "offices_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."offices"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "offices_rels" ADD CONSTRAINT "offices_rels_media_fk" FOREIGN KEY ("media_id") REFERENCES "public"."media"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "career_life_videos" ADD CONSTRAINT "career_life_videos_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."career"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "career_rels" ADD CONSTRAINT "career_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."career"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "career_rels" ADD CONSTRAINT "career_rels_media_fk" FOREIGN KEY ("media_id") REFERENCES "public"."media"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "offices_rels_order_idx" ON "offices_rels" USING btree ("order");
  CREATE INDEX "offices_rels_parent_idx" ON "offices_rels" USING btree ("parent_id");
  CREATE INDEX "offices_rels_path_idx" ON "offices_rels" USING btree ("path");
  CREATE INDEX "offices_rels_media_id_idx" ON "offices_rels" USING btree ("media_id");
  CREATE INDEX "career_life_videos_order_idx" ON "career_life_videos" USING btree ("_order");
  CREATE INDEX "career_life_videos_parent_id_idx" ON "career_life_videos" USING btree ("_parent_id");
  CREATE INDEX "career_rels_order_idx" ON "career_rels" USING btree ("order");
  CREATE INDEX "career_rels_parent_idx" ON "career_rels" USING btree ("parent_id");
  CREATE INDEX "career_rels_path_idx" ON "career_rels" USING btree ("path");
  CREATE INDEX "career_rels_media_id_idx" ON "career_rels" USING btree ("media_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP TABLE "offices_rels" CASCADE;
  DROP TABLE "career_life_videos" CASCADE;
  DROP TABLE "career_rels" CASCADE;
  ALTER TABLE "career_locales" DROP COLUMN "offices_title";
  ALTER TABLE "career_locales" DROP COLUMN "offices_lead";
  ALTER TABLE "career_locales" DROP COLUMN "life_title";
  ALTER TABLE "career_locales" DROP COLUMN "life_lead";`)
}
