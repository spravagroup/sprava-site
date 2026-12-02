import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "team" ADD COLUMN "agent_password" varchar;
  ALTER TABLE "team" ADD COLUMN "share_code" varchar;
  UPDATE "team" SET "share_code" = substr(md5(random()::text || "id"::text || clock_timestamp()::text), 1, 10) WHERE "share_code" IS NULL;`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "team" DROP COLUMN "agent_password";
  ALTER TABLE "team" DROP COLUMN "share_code";`)
}
