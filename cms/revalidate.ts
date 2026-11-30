import { revalidatePath } from 'next/cache';

/** After any edit in the admin, refresh every cached page of the site. Content is small, so a full refresh is simplest. */
export function revalidateSite() {
  try {
    revalidatePath('/', 'layout');
  } catch {
    // Outside a Next.js request (migrations, scripts) there is nothing to revalidate.
  }
}

export const revalidateHooks = {
  afterChange: [
    ({ doc }: { doc: unknown }) => {
      revalidateSite();
      return doc;
    },
  ],
  afterDelete: [
    ({ doc }: { doc: unknown }) => {
      revalidateSite();
      return doc;
    },
  ],
};
