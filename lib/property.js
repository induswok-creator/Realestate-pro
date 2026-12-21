// Core property helpers: pricing, share-link encoding, message drafting.

export const DEFAULT_SETTINGS = {
  agentName: '',
  agentPhone: '',
  agencyName: 'PropDesk',
};

/** Listing lifecycle marks the agent can toggle from the dashboard. */
export const AVAILABILITY_OPTIONS = [
  { value: 'available', label: 'Available' },
  { value: 'token', label: 'Token Done' },
  { value: 'sold', label: 'Sold' },
];

export function availabilityLabel(a) {
  return AVAILABILITY_OPTIONS.find((o) => o.value === a)?.label || 'Available';
}

export function uid() {
  return `p_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
}

export function emptyProperty() {
  return {
    id: uid(),
    title: '',
    propertyFor: 'sale',
    price: null,
    location: '',
    type: 'Flat',
    bhk: null,
    area: null,
    areaUnit: 'sqft',
    furnishing: '',
    floor: '',
    age: '',
    facing: '',
    status: '',
    tags: [],
    amenities: [],
    contactPhone: '',
    contactName: '',
    description: '',
    image: '',
    source: '',
    availability: 'available',
    createdAt: Date.now(),
    updatedAt: Date.now(),
  };
}

/** ₹2.85 Cr · ₹85 L · ₹45,000 */
export function formatPrice(n) {
  if (n == null || !Number.isFinite(Number(n))) return 'Price on request';
  const v = Number(n);
  if (v >= 1e7) {
    const cr = v / 1e7;
    return `₹${trimNum(cr)} Cr`;
  }
  if (v >= 1e5) {
    const l = v / 1e5;
    return `₹${trimNum(l)} L`;
  }
  return `₹${v.toLocaleString('en-IN')}`;
}

function trimNum(n) {
  const r = Math.round(n * 100) / 100;
  return String(r);
}

export function formatArea(p) {
  if (p.area == null) return '';
  const unit = p.areaUnit === 'sq yd' ? 'sq yd' : p.areaUnit === 'gaj' ? 'gaj' : 'sqft';
  return `${Number(p.area).toLocaleString('en-IN')} ${unit}`;
}

export function bhkLabel(p) {
  if (p.bhk == null) return '';
  return p.bhk === 0 ? 'Studio' : `${p.bhk} BHK`;
}

export function factsList(p) {
  const facts = [];
  if (p.type) facts.push(p.type);
  const b = bhkLabel(p);
  if (b) facts.push(b);
  const a = formatArea(p);
  if (a) facts.push(a);
  if (p.furnishing) facts.push(p.furnishing);
  if (p.floor) facts.push(p.floor);
  if (p.facing) facts.push(p.facing);
  if (p.age) facts.push(p.age);
  if (p.status) facts.push(p.status);
  return facts;
}

/* ------------------------------------------------------------------ */
/* Share URL encoding (property travels inside the link — no database) */
/* ------------------------------------------------------------------ */

const SHARE_KEYS = [
  'title', 'propertyFor', 'price', 'location', 'type', 'bhk', 'area', 'areaUnit',
  'furnishing', 'floor', 'age', 'facing', 'status', 'tags', 'amenities',
  'contactPhone', 'contactName', 'description', 'image', 'createdAt',
  'agentPhone', 'agentName', 'agencyName', 'availability',
];

export function toSharePayload(p) {
  const out = {};
  for (const k of SHARE_KEYS) {
    if (p[k] !== undefined && p[k] !== null && p[k] !== '' && !(Array.isArray(p[k]) && !p[k].length)) {
      out[k] = p[k];
    }
  }
  if (typeof out.description === 'string' && out.description.length > 900) {
    out.description = out.description.slice(0, 900) + '…';
  }
  return out;
}

export function encodeProperty(p) {
  const json = JSON.stringify(toSharePayload(p));
  const bytes = new TextEncoder().encode(json);
  let binary = '';
  for (const b of bytes) binary += String.fromCharCode(b);
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

export function decodeProperty(encoded) {
  try {
    const b64 = String(encoded).replace(/-/g, '+').replace(/_/g, '/');
    const binary = atob(b64);
    const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0));
    const obj = JSON.parse(new TextDecoder().decode(bytes));
    if (!obj || typeof obj !== 'object' || !obj.title) throw new Error('bad payload');
    return { ...emptyProperty(), ...obj, id: 'shared', source: '' };
  } catch {
    return null;
  }
}

export function sharePath(p) {
  return `/p/${encodeProperty(p)}`;
}

export function absoluteShareUrl(p, origin) {
  const base = origin || (typeof window !== 'undefined' ? window.location.origin : '');
  return `${base}${sharePath(p)}`;
}

/* ------------------------------------------------------------------ */
/* Catalogue: ALL listings inside one shareable link (gzip + b64url)   */
/* ------------------------------------------------------------------ */

export function buildCatalogue(properties, settings = {}) {
  return {
    v: 1,
    agency: settings.agencyName || 'PropDesk',
    agentName: settings.agentName || '',
    agentPhone: settings.agentPhone || '',
    properties: (properties || []).map((p) => {
      const payload = toSharePayload(p);
      // Keep the link as small as possible — the catalogue page shows less
      // than the full listing page, so heavy fields are capped here.
      if (typeof payload.description === 'string' && payload.description.length > 300) {
        payload.description = payload.description.slice(0, 300) + '…';
      }
      if (Array.isArray(payload.amenities) && payload.amenities.length > 8) {
        payload.amenities = payload.amenities.slice(0, 8);
      }
      if (Array.isArray(payload.tags) && payload.tags.length > 4) {
        payload.tags = payload.tags.slice(0, 4);
      }
      delete payload.createdAt;
      return payload;
    }),
  };
}

/** Ask our own /api/shorten for a compact share link (best-effort). */
export async function shortenUrl(longUrl) {
  try {
    const r = await fetch(`/api/shorten?u=${encodeURIComponent(longUrl)}`);
    if (!r.ok) return null;
    const j = await r.json();
    return typeof j.short === 'string' && j.short ? j.short : null;
  } catch {
    return null;
  }
}

/** gzip-compress (when available) → base64url. Server decodes with node:zlib. */
export async function encodeCatalogue(cat) {
  const bytes = new TextEncoder().encode(JSON.stringify(cat));
  let out = bytes;
  if (typeof CompressionStream !== 'undefined') {
    try {
      const stream = new Blob([bytes]).stream().pipeThrough(new CompressionStream('gzip'));
      out = new Uint8Array(await new Response(stream).arrayBuffer());
    } catch {
      out = bytes; // fallback: raw JSON still decodes
    }
  }
  let binary = '';
  for (const b of out) binary += String.fromCharCode(b);
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

/** Agent-facing WhatsApp draft: one line per property + catalogue link. */
export function catalogueWhatsAppMessage(cat, link = '') {
  const hello = cat.agentName
    ? `Hi ${cat.agentName}, I'm interested in your properties 👇`
    : "Hi, I'm interested in your properties 👇";
  const lines = [hello, ''];
  (cat.properties || []).slice(0, 20).forEach((p, i) => {
    const loc = p.location ? ` — ${p.location}` : '';
    lines.push(`${i + 1}. ${p.title} — ${formatPrice(p.price)}${loc}`);
  });
  if (link) lines.push(`🔗 ${link}`);
  return lines.join('\n');
}

/* ------------------------------------------------------------------ */
/* Copy / WhatsApp drafting                                           */
/* ------------------------------------------------------------------ */

export function detailsText(p, link = '') {
  const lines = [];
  if (p.title) lines.push(`🏠 ${p.title}`);
  if (p.location) lines.push(`📍 ${p.location}`);
  const price = formatPrice(p.price);
  const forLabel = p.propertyFor === 'rent' ? 'Rent' : 'Sale';
  lines.push(`💰 ${price} (${forLabel})`);
  const facts = factsList(p);
  if (facts.length) lines.push(`📐 ${facts.join(' · ')}`);
  if (p.availability === 'sold') lines.push('❌ SOLD — ask the agent for similar options');
  else if (p.availability === 'token') lines.push('🟡 Token done (under booking) — ask about similar options');
  if (p.amenities?.length) lines.push(`✨ ${p.amenities.slice(0, 6).join(', ')}`);
  if (p.description) {
    const d = p.description.replace(/\s+/g, ' ').trim();
    lines.push(d.length > 300 ? d.slice(0, 300) + '…' : d);
  }
  if (link) lines.push(`🔗 ${link}`);
  const sig = [p.contactName, p.contactPhone].filter(Boolean).join(' · ');
  if (sig) lines.push(`— ${sig}`);
  return lines.join('\n');
}

export function whatsappDraft(p, link = '') {
  return detailsText(p, link);
}

/** Client → agent opener: greeting + full property details + link, pre-filled in wa.me. */
export function clientWhatsAppMessage(p, link = '', agentName = '') {
  const hello = agentName
    ? `Hi ${agentName}, I'm interested in this property 👇`
    : "Hi, I'm interested in this property 👇";
  const lines = [hello, ''];
  if (p.title) lines.push(`🏠 ${p.title}`);
  if (p.location) lines.push(`📍 ${p.location}`);
  const forLabel = p.propertyFor === 'rent' ? 'Rent' : 'Sale';
  lines.push(`💰 ${formatPrice(p.price)} (${forLabel})`);
  const facts = factsList(p);
  if (facts.length) lines.push(`📐 ${facts.join(' · ')}`);
  if (p.availability === 'sold') lines.push('❌ SOLD — ask the agent for similar options');
  else if (p.availability === 'token') lines.push('🟡 Token done (under booking) — ask about similar options');
  if (p.amenities?.length) lines.push(`✨ ${p.amenities.slice(0, 6).join(', ')}`);
  if (p.description) {
    const d = p.description.replace(/\s+/g, ' ').trim();
    lines.push(d.length > 300 ? d.slice(0, 300) + '…' : d);
  }
  if (link) lines.push(`🔗 ${link}`);
  return lines.join('\n');
}

export function waDirectLink(phone, text) {
  const digits = String(phone || '').replace(/[^\d]/g, '');
  const num = digits.length === 10 && /^[6-9]/.test(digits) ? `91${digits}` : digits;
  const q = text ? `?text=${encodeURIComponent(text)}` : '';
  return num ? `https://wa.me/${num}${q}` : `https://wa.me/${q}`;
}

export async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    try {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
      return true;
    } catch {
      return false;
    }
  }
}
