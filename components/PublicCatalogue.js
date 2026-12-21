'use client';

import { useState } from 'react';
import Icon, { WhatsAppIcon } from './Icon';
import {
  bhkLabel,
  catalogueWhatsAppMessage,
  clientWhatsAppMessage,
  copyText,
  formatArea,
  formatPrice,
  sharePath,
  waDirectLink,
} from '@/lib/property';

const TYPE_EMOJI = {
  Flat: '🏢', House: '🏠', Villa: '🏡', Plot: '🟩', Shop: '🏪',
  Office: '🏬', Warehouse: '🏭', PG: '🛏️', Penthouse: '🌆', 'Builder Floor': '🏗️',
};

/**
 * Universal catalogue page — every property the agent has shared, in one link.
 * Same client-first look as the single listing page (dark agency header),
 * with per-property WhatsApp/View actions and a catalogue-level CTA.
 */
export default function PublicCatalogue({ cat, shareUrl }) {
  const [copied, setCopied] = useState(false);
  const agency = cat.agency || 'PropDesk';
  const agentName = cat.agentName || 'Your Agent';
  const greetName = cat.agentName || '';
  const phone = cat.agentPhone || '';
  const list = cat.properties || [];

  const link = shareUrl || (typeof window !== 'undefined' ? window.location.href : '');
  const catMessage = catalogueWhatsAppMessage(cat, link);
  const chatLink = waDirectLink(phone, catMessage);

  async function copyLink() {
    const ok = await copyText(link);
    setCopied(ok);
    if (ok) setTimeout(() => setCopied(false), 1800);
  }

  function enriched(p) {
    return {
      ...p,
      agentName: greetName || p.agentName,
      agentPhone: phone || p.agentPhone,
      agencyName: agency,
    };
  }

  function openWhatsApp(p) {
    const ep = enriched(p);
    const path = sharePath(ep);
    const abs = typeof window !== 'undefined' ? window.location.origin + path : path;
    window.open(waDirectLink(phone || ep.contactPhone || '', clientWhatsAppMessage(ep, abs, greetName)), '_blank', 'noopener');
  }

  return (
    <div className="min-h-screen bg-slate-50 pb-24">
      {/* Dark agency header */}
      <header className="sticky top-0 z-40 bg-ink-900 text-white">
        <div className="mx-auto flex max-w-4xl items-center justify-between px-4 py-3">
          <div className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/10">
              <Icon name="grid" className="h-4 w-4" />
            </span>
            <div className="leading-tight">
              <p className="text-sm font-extrabold">{agency}</p>
              <p className="text-[10px] font-medium text-white/55">
                Property catalogue · {list.length} {list.length === 1 ? 'listing' : 'listings'}
              </p>
            </div>
          </div>
          <button
            onClick={copyLink}
            className="flex items-center gap-1.5 rounded-lg bg-white/10 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-white/20"
          >
            {copied ? <Icon name="check" className="h-3.5 w-3.5" /> : <Icon name="link" className="h-3.5 w-3.5" />}
            {copied ? 'Link copied' : 'Copy link'}
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-4 py-5">
        {/* Intro */}
        <div className="card p-5">
          <div className="flex flex-col items-center gap-4 text-center sm:flex-row sm:text-left">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-ink-900 text-lg font-extrabold text-white">
              {agentName.split(' ').map((w) => w[0]).slice(0, 2).join('').toUpperCase()}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-[10px] font-bold uppercase tracking-wide text-slate-400">Presented by</p>
              <p className="text-sm font-extrabold text-slate-900">{agentName}</p>
              <p className="text-xs text-slate-500">
                {list.length} {list.length === 1 ? 'property' : 'properties'} available · {agency}
              </p>
            </div>
            {phone && (
              <a href={chatLink} target="_blank" rel="noopener" className="btn-wa w-full !justify-center sm:w-auto">
                <WhatsAppIcon className="h-5 w-5" /> Ask about these
              </a>
            )}
          </div>
        </div>

        {/* Listings */}
        {list.length === 0 ? (
          <div className="card mt-4 px-6 py-12 text-center">
            <p className="text-sm font-bold text-slate-900">No properties in this catalogue yet</p>
            <p className="mt-1 text-xs text-slate-500">Ask the agent to share an updated link.</p>
          </div>
        ) : (
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            {list.map((p) => {
              const avail = p.availability || 'available';
              const facts = [bhkLabel(p), formatArea(p), p.furnishing].filter(Boolean);
              return (
                <article key={p.id} className="card group flex flex-col overflow-hidden">
                  <div className="relative h-40 overflow-hidden bg-gradient-to-br from-slate-100 to-slate-200">
                    {p.image ? (
                      <img
                        src={p.image}
                        alt={p.title}
                        loading="lazy"
                        className={`h-full w-full object-cover transition duration-500 group-hover:scale-105 ${
                          avail === 'sold' ? 'grayscale' : ''
                        }`}
                        onError={(e) => {
                          e.currentTarget.style.display = 'none';
                        }}
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center text-5xl">
                        {TYPE_EMOJI[p.type] || '🏠'}
                      </div>
                    )}
                    <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
                      <span
                        className={`rounded-full px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide shadow-sm ${
                          avail === 'sold'
                            ? 'bg-red-600 text-white'
                            : avail === 'token'
                              ? 'bg-amber-500 text-white'
                              : p.propertyFor === 'rent'
                                ? 'bg-sky-500 text-white'
                                : 'bg-emerald-600 text-white'
                        }`}
                      >
                        {avail === 'sold'
                          ? 'Sold'
                          : avail === 'token'
                            ? 'Token Done'
                            : p.propertyFor === 'rent'
                              ? 'For Rent'
                              : 'For Sale'}
                      </span>
                      {avail === 'available' && p.status && (
                        <span className="rounded-full bg-white/95 px-2.5 py-1 text-[11px] font-semibold text-slate-700 shadow-sm">
                          {p.status}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-1 flex-col p-4">
                    <h3 className="line-clamp-2 text-sm font-bold leading-snug text-slate-900">{p.title}</h3>
                    <p className="mt-1 flex items-center gap-1 truncate text-xs text-slate-500">
                      <Icon name="home" className="h-3.5 w-3.5 shrink-0" />
                      <span className="truncate">{p.location || 'Location on request'}</span>
                    </p>
                    <p className="mt-2 text-lg font-extrabold tracking-tight text-slate-900">
                      {formatPrice(p.price)}
                      {p.propertyFor === 'rent' && p.price != null && p.price < 1e5 && (
                        <span className="text-xs font-semibold text-slate-400"> /month</span>
                      )}
                    </p>
                    {facts.length > 0 && (
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {facts.map((f) => (
                          <span key={f} className="chip">{f}</span>
                        ))}
                      </div>
                    )}

                    <div className="mt-4 flex gap-1.5 border-t border-slate-100 pt-3">
                      <a
                        href={sharePath(enriched(p))}
                        className="flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-slate-100 px-2 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-200"
                      >
                        <Icon name="eye" className="h-3.5 w-3.5" /> View
                      </a>
                      {phone && (
                        <button
                          onClick={() => openWhatsApp(p)}
                          className="flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-[#25D366] px-2 py-2 text-xs font-semibold text-white transition hover:bg-[#1fb855]"
                        >
                          <WhatsAppIcon className="h-3.5 w-3.5" /> WhatsApp
                        </button>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </main>

      {/* Sticky mobile action bar */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-slate-200 bg-white/95 px-4 py-3 backdrop-blur">
        <div className="mx-auto flex max-w-4xl gap-2">
          <button onClick={copyLink} className="btn-ghost flex-1">
            {copied ? <Icon name="check" className="h-4 w-4 text-emerald-600" /> : <Icon name="link" className="h-4 w-4" />}
            {copied ? 'Copied' : 'Copy link'}
          </button>
          {phone ? (
            <a href={chatLink} target="_blank" rel="noopener" className="btn-wa flex-[2] !justify-center">
              <WhatsAppIcon className="h-5 w-5" /> WhatsApp {agentName === 'Your Agent' ? 'agent' : agentName}
            </a>
          ) : (
            <span className="flex flex-[2] items-center justify-center rounded-xl bg-slate-100 px-3 text-xs font-semibold text-slate-400">
              Agent contact coming soon
            </span>
          )}
        </div>
      </div>

      <p className="pb-4 text-center text-[11px] text-slate-400">
        {list.length} properties · Listed on {agency} · Presented by {agentName}
      </p>
    </div>
  );
}
