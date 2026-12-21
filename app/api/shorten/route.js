export const dynamic = 'force-dynamic';

/** Crude per-instance guard so a runaway client can't burn our shortener quota. */
let recent = [];

/**
 * GET /api/shorten?u=<long url> → { short, long }
 * Proxies the keyless is.gd API server-side. On any failure the client
 * simply falls back to the original link — shortening is best-effort.
 */
export async function GET(request) {
  const u = new URL(request.url).searchParams.get('u');
  if (!u || !/^https?:\/\//.test(u)) {
    return Response.json({ short: null, long: u || '' }, { status: 400 });
  }

  const now = Date.now();
  recent = recent.filter((t) => now - t < 600000); // 10-minute window
  if (recent.length >= 60) {
    return Response.json({ short: null, long: u, reason: 'rate' });
  }
  recent.push(now);

  try {
    const res = await fetch(`https://is.gd/create.php?format=json&url=${encodeURIComponent(u)}`, {
      signal: AbortSignal.timeout(6000),
    });
    const data = await res.json();
    if (data && typeof data.shorturl === 'string' && data.shorturl.startsWith('http')) {
      return Response.json({ short: data.shorturl, long: u });
    }
  } catch {
    /* fall through */
  }
  return Response.json({ short: null, long: u });
}
