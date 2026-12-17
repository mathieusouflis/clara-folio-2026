import { type MigrateDownArgs, type MigrateUpArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
    CREATE INDEX IF NOT EXISTS "about_locales_parent_id_idx" ON "about_locales" ("_parent_id");
    CREATE INDEX IF NOT EXISTS "categories_locales_parent_id_idx" ON "categories_locales" ("_parent_id");
    CREATE INDEX IF NOT EXISTS "projects_content_content_description_locales_parent_id_idx" ON "projects_content_content_description_locales" ("_parent_id");
    CREATE INDEX IF NOT EXISTS "projects_content_locales_parent_id_idx" ON "projects_content_locales" ("_parent_id");
    CREATE INDEX IF NOT EXISTS "projects_locales_parent_id_idx" ON "projects_locales" ("_parent_id");
    CREATE INDEX IF NOT EXISTS "services_locales_parent_id_idx" ON "services_locales" ("_parent_id");
  `)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
    DROP INDEX IF EXISTS "about_locales_parent_id_idx";
    DROP INDEX IF EXISTS "categories_locales_parent_id_idx";
    DROP INDEX IF EXISTS "projects_content_content_description_locales_parent_id_idx";
    DROP INDEX IF EXISTS "projects_content_locales_parent_id_idx";
    DROP INDEX IF EXISTS "projects_locales_parent_id_idx";
    DROP INDEX IF EXISTS "services_locales_parent_id_idx";
  `)
}
