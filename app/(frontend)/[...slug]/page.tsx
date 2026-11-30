import { notFound, permanentRedirect, redirect } from 'next/navigation';
import { findRedirect } from '@/lib/cms';

// Any address that is not a real page: check the redirects managed in the admin, otherwise 404.
export default async function CatchAll({ params }: { params: Promise<{ slug: string[] }> }) {
  const { slug } = await params;
  const from = '/' + slug.map(decodeURIComponent).join('/');
  const r = (await findRedirect(from)) ?? (await findRedirect(from + '/'));
  if (!r) notFound();
  if (r.permanent) permanentRedirect(r.url);
  redirect(r.url);
}
