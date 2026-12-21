import { headers } from 'next/headers';
import { notFound } from 'next/navigation';
import PublicProperty from '@/components/PublicProperty';
import { decodeProperty, formatPrice } from '@/lib/property';

export const dynamic = 'force-dynamic';

async function resolveShare(data) {
  const p = decodeProperty(data);
  if (!p) return null;
  try {
    const h = await headers();
    const host = h.get('host');
    const proto = h.get('x-forwarded-proto') || 'https';
    p._origin = host ? `${proto}://${host}` : '';
  } catch {
    p._origin = '';
  }
  return p;
}

export async function generateMetadata({ params }) {
  const { data } = await params;
  const p = await resolveShare(data);
  if (!p) return { title: 'Property not found — PropDesk' };
  return {
    title: `${p.title} · ${formatPrice(p.price)} — ${p.location || 'PropDesk'}`,
    description: (p.description || `${p.title} — ${formatPrice(p.price)}`).slice(0, 160),
    openGraph: {
      title: `${p.title} · ${formatPrice(p.price)}`,
      description: (p.description || p.title).slice(0, 160),
      type: 'article',
    },
  };
}

export default async function SharedPropertyPage({ params }) {
  const { data } = await params;
  const p = await resolveShare(data);
  if (!p) notFound();

  // The link itself carries the property + agent contact details, so any
  // client can open it without an account or database.
  const shareUrl = p._origin ? `${p._origin}/p/${data}` : '';

  return <PublicProperty p={p} settings={null} shareUrl={shareUrl} />;
}
