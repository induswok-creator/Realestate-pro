import { headers } from 'next/headers';
import { notFound } from 'next/navigation';
import { gunzipSync } from 'node:zlib';
import PublicCatalogue from '@/components/PublicCatalogue';
import { emptyProperty } from '@/lib/property';

export const dynamic = 'force-dynamic';

/** Catalogue travels gzip-compressed inside the URL — decode server-side. */
function resolveCatalogue(data) {
  try {
    const b64 = String(data).replace(/-/g, '+').replace(/_/g, '/');
    const buf = Buffer.from(b64, 'base64');
    if (buf.length < 2) return null;
    const isGzip = buf[0] === 0x1f && buf[1] === 0x8b;
    const json = (isGzip ? gunzipSync(buf) : buf).toString('utf8');
    const cat = JSON.parse(json);
    if (!cat || cat.v !== 1 || !Array.isArray(cat.properties)) return null;
    return {
      v: 1,
      agency: String(cat.agency || ''),
      agentName: String(cat.agentName || ''),
      agentPhone: String(cat.agentPhone || ''),
      properties: cat.properties.map((p, i) => ({
        ...emptyProperty(),
        ...(p && typeof p === 'object' ? p : {}),
        id: `c${i}`,
      })),
    };
  } catch {
    return null;
  }
}

async function withOrigin(data) {
  let origin = '';
  try {
    const h = await headers();
    const host = h.get('host');
    const proto = h.get('x-forwarded-proto') || 'https';
    origin = host ? `${proto}://${host}` : '';
  } catch {
    origin = '';
  }
  return { cat, origin: origin ? `${origin}/c/${data}` : '' };
}

export async function generateMetadata({ params }) {
  const { data } = await params;
  const cat = resolveCatalogue(data);
  if (!cat) return { title: 'Catalogue not found — PropDesk' };
  const who = cat.agentName || cat.agency || 'PropDesk';
  return {
    title: `Property Catalogue — ${cat.agency || 'PropDesk'}`,
    description: `${cat.properties.length} properties from ${who}. View details and message the agent on WhatsApp.`,
    openGraph: {
      title: `Property Catalogue — ${cat.agency || 'PropDesk'}`,
      description: `${cat.properties.length} properties from ${who}.`,
      type: 'website',
    },
  };
}

export default async function CataloguePage({ params }) {
  const { data } = await params;
  const cat = resolveCatalogue(data);
  if (!cat) notFound();
  const { origin } = await withOrigin(data);
  return <PublicCatalogue cat={cat} shareUrl={origin} />;
}
