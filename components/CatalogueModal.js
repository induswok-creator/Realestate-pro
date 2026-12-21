'use client';

import { useEffect, useMemo, useState } from 'react';
import Icon, { WhatsAppIcon } from './Icon';
import {
  buildCatalogue,
  catalogueWhatsAppMessage,
  copyText,
  encodeCatalogue,
  shortenUrl,
  waDirectLink,
} from '@/lib/property';

function hashKey(s) {
  let h = 5381;
  for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) >>> 0;
  return `propdesk.short.v1.${h}`;
}

/**
 * Share every listing through ONE universal catalogue link.
 * The whole inventory travels inside the URL (gzip-compressed) — no database.
 * The raw link is long, so it is auto-shortened via /api/shorten (best-effort,
 * cached in localStorage; the full link always remains available).
 */
export default function CatalogueModal({ properties, settings, onClose, notify }) {
  const [url, setUrl] = useState('');
  const [short, setShort] = useState('');
  const [shortening, setShortening] = useState(false);

  const cat = useMemo(
    () => buildCatalogue(properties, settings),
    [properties, settings]
  );

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const enc = await encodeCatalogue(cat);
        const long = `${window.location.origin}/c/${enc}`;
        if (!alive) return;
        setUrl(long);

        // Shorten once, then cache — is.gd links are permanent.
        setShortening(true);
        let s = null;
        try {
          s = localStorage.getItem(hashKey(long));
        } catch {}
        if (!s) {
          s = await shortenUrl(long);
          if (s) {
            try {
              localStorage.setItem(hashKey(long), s);
            } catch {}
          }
        }
        if (alive && s) setShort(s);
        if (alive) setShortening(false);
      } catch {
        if (alive) setShortening(false);
      }
    })();
    const onKey = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      alive = false;
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [cat, onClose]);

  const link = short || url;
  const message = link ? catalogueWhatsAppMessage(cat, link) : '';
  const agentPhone = settings?.agentPhone || properties?.[0]?.contactPhone || '';
  const needsWarning = !short && url.length > 7000;

  async function copy(text, label) {
    const ok = await copyText(text);
    notify(ok ? `${label} copied ✓` : 'Copy failed — select and copy manually');
  }

  async function shareNative() {
    try {
      await navigator.share({ title: 'Property catalogue', text: message, url: link });
      notify('Shared ✓');
    } catch {
      /* user cancelled */
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/50 p-0 backdrop-blur-sm sm:items-center sm:p-4"
      onClick={onClose}
    >
      <div
        className="max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-t-3xl bg-white p-5 shadow-pop sm:rounded-3xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h3 className="text-base font-bold text-slate-900">Share catalogue</h3>
            <p className="text-xs text-slate-500">
              One universal link · all {cat.properties.length} {cat.properties.length === 1 ? 'property' : 'properties'}
            </p>
          </div>
          <button onClick={onClose} className="rounded-full p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700">
            <Icon name="x" className="h-5 w-5" />
          </button>
        </div>

        {/* Catalogue link — short version */}
        <div className="rounded-2xl border border-slate-200 bg-slate-50 p-3">
          <p className="label mb-1.5">
            Catalogue link
            {short && <span className="ml-1.5 text-emerald-600">✓ short</span>}
            {shortening && <span className="ml-1.5 text-slate-400">shortening…</span>}
          </p>
          <div className="flex gap-2">
            <input
              readOnly
              value={link || 'Building link…'}
              className="field flex-1 !bg-white text-xs font-semibold"
              onFocus={(e) => e.target.select()}
            />
            <button onClick={() => link && copy(link, 'Link')} className="btn-dark !px-3" disabled={!link}>
              <Icon name="copy" />
            </button>
          </div>

          {short && (
            <div className="mt-2 flex items-center gap-2">
              <span className="truncate text-[10px] text-slate-400" title={url}>
                Full link ({url.length.toLocaleString()} chars)
              </span>
              <button
                onClick={() => copy(url, 'Full link')}
                className="shrink-0 rounded-md border border-slate-200 px-1.5 py-0.5 text-[10px] font-semibold text-slate-500 hover:bg-white"
              >
                copy full
              </button>
            </div>
          )}
          {needsWarning && (
            <p className="mt-1.5 text-[11px] font-semibold text-amber-600">
              ⚠️ Could not shorten — some chat apps may truncate very long links. Keep under ~40 properties per link.
            </p>
          )}
        </div>

        {/* WhatsApp draft preview */}
        <div className="mt-4">
          <p className="label">Auto-drafted WhatsApp message</p>
          <div className="max-h-44 overflow-y-auto rounded-2xl rounded-tl-md bg-[#dcf8c6] p-3 text-[13px] leading-relaxed text-slate-800 shadow-inner">
            <span className="whitespace-pre-wrap">{message || '…'}</span>
            <span className="mt-2 block text-right text-[10px] text-slate-500">
              {new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} ✓✓
            </span>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-2">
          <button
            onClick={() => link && window.open(waDirectLink(agentPhone, message), '_blank', 'noopener')}
            className="btn-wa col-span-2 !justify-center"
            disabled={!link}
          >
            <WhatsAppIcon className="h-5 w-5" /> Send on WhatsApp
          </button>
          <button onClick={() => message && copy(message, 'Message')} className="btn-ghost">
            <Icon name="copy" /> Copy message
          </button>
          <button onClick={() => link && copy(link, 'Link')} className="btn-ghost">
            <Icon name="link" /> Copy link
          </button>
          <button onClick={shareNative} className="btn-ghost" title="Device share sheet">
            <Icon name="share" /> More…
          </button>
          <button
            onClick={() => notify('Catalogue updates when you re-open this dialog after edits')}
            className="btn-ghost"
          >
            <Icon name="spark" /> How it works
          </button>
        </div>

        <p className="mt-3 text-center text-[11px] text-slate-400">
          The catalogue is a snapshot — re-open this dialog after adding or editing properties to refresh the link.
        </p>
      </div>
    </div>
  );
}
