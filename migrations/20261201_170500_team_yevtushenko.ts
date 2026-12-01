import { readFile } from 'node:fs/promises';
import path from 'node:path';
import type { MigrateDownArgs, MigrateUpArgs } from '@payloadcms/db-postgres';

// Adds the first real team member with a photo, so the agent's photo shows on his objects from LigaPro.
const NAME = 'Євтушенко Максим';

export async function up({ payload, req }: MigrateUpArgs): Promise<void> {
  const ctx = { req, overrideAccess: true, context: { seed: true } } as const;
  const file = await readFile(path.resolve(process.cwd(), 'migrations/data/team/yevtushenko-maksym.jpg'));
  const photo = await payload.create({
    ...ctx,
    collection: 'media',
    locale: 'uk',
    data: { alt: NAME },
    file: { data: file, mimetype: 'image/jpeg', name: 'yevtushenko-maksym.jpg', size: file.length },
  });
  const kyiv = (await payload.find({ ...ctx, collection: 'offices', locale: 'uk', where: { city: { like: 'Київ' } }, limit: 1 })).docs[0];
  const existing = (await payload.find({ ...ctx, collection: 'team', locale: 'uk', where: { name: { equals: NAME } }, limit: 1 })).docs[0];
  const data = { name: NAME, phone: '+380 63 851 48 85', photo: photo.id, ...(kyiv ? { office: kyiv.id } : {}) };
  if (existing) await payload.update({ ...ctx, collection: 'team', id: existing.id, locale: 'uk', data });
  else await payload.create({ ...ctx, collection: 'team', locale: 'uk', data: { ...data, role: 'Керівник відділу продажів', active: true, order: 0 } });
}

export async function down({ payload, req }: MigrateDownArgs): Promise<void> {
  await payload.delete({ req, overrideAccess: true, collection: 'team', where: { name: { equals: NAME } } });
}
