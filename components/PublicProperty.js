'use client';

import { useState } from 'react';
import Icon, { WhatsAppIcon } from './Icon';
import {
  bhkLabel,
  copyText,
  detailsText,
  formatArea,
  formatPrice,
  waDirectLink,
} from '@/lib/property';

const TYPE_EMOJI = {
  Flat: '🏢', House: '🏠', Villa: '🏡', Plot: '🟩', Shop: '🏪',
  Office: '🏬', Warehouse: '🏭', PG: '🛏️', Penthouse: '🌆', 'Builder Floor': '🏗️',
};

export default function PublicProperty({ p, settings, shareUrl }) {
  const [copied, setCopied] = useState(false);
  const agentName = p.agentName || settings?.agentName || p.contactName || 'Your Agent';
  const agency = p.agencyName || settings?.agencyName || 'PropDesk';
  const phone = p.agentPhone || settings?.agentPhone || p.contactPhone || '';

  const intro = `Hi, I'm interested in "${p.title}" (${formatPrice(p.price)}) listed on ${agency}. Is it still available?`;
  const chatLink = waDirectLink(phone, intro);
  const facts = [
    { label: 'Type', value: p.type },
    { label: 'Configuration', value: bhkLabel(p) },
    { label: 'Area', value: formatArea(p) },
    { label: 'Furnishing', value: p.furnishing },
    { label: 'Floor', value: p.floor },
    { label: 'Facing', value: p.facing },
    { label: 'Age', value: p.age },
    { label: 'Status', value: p.status },
  ].filter((f) => f.value);

  async function copyDetails() {
    const ok = await copyText(detailsText(p, shareUrl));
    setCopied(ok);
    if (ok) setTimeout(() => setCopied(false), 1800);
  }

  return (
    <div className="min-h-screen bg-slate-50 pb-24">
      {/* Top bar */}
      <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/90 backdrop-blur">
        <div className="mx-auto flex max-w-3xl items-center justify-between px-4 py-3">
          <div className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-ink-900 text-white">
              <Icon name="home" className="h-4 w-4" />
            </span>
            <span className="text-sm font-extrabold text-slate-900">{agency}</span>
          </div>
          <button
            onClick={copyDetails}
            className="flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-600 transition hover:bg-slate-50"
          >
            {copied ? <Icon name="check" className="h-3.5 w-3.5 text-emerald-600" /> : <Icon name="copy" className="h-3.5 w-3.5" />}
            {copied ? 'Copied' : 'Copy details'}
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-3xl">
        {/* Hero */}
        <div className="relative h-56 overflow-hidden bg-gradient-to-br from-slate-200 to-slate-300 sm:h-80">
          {p.image ? (
            <img
              src={p.image}
              alt={p.title}
              className="h-full w-full object-cover"
              onError={(e) => {
                e.currentTarget.style.display = 'none';
              }}
            />
          ) : (
            <div className="flex h-full items-center justify-center text-7xl">
              {TYPE_EMOJI[p.type] || '🏠'}
            </div>
          )}
          <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-slate-900/70 to-transparent" />
          <div className="absolute bottom-4 left-4 right-4 flex flex-wrap items-center gap-2">
            <span
              className={`rounded-full px-3 py-1 text-xs font-bold uppercase tracking-wide ${
                p.propertyFor === 'rent' ? 'bg-sky-500 text-white' : 'bg-emerald-500 text-white'
              }`}
            >
              {p.propertyFor === 'rent' ? 'For Rent' : 'For Sale'}
            </span>
            {p.status && (
              <span className="rounded-full bg-white/95 px-3 py-1 text-xs font-bold text-slate-800">
                {p.status}
              </span>
            )}
            <span className="rounded-full bg-white/95 px-3 py-1 text-xs font-bold text-slate-800">
              {formatPrice(p.price)}
              {p.propertyFor === 'rent' && p.price != null && p.price < 1e5 ? ' /month' : ''}
            </span>
          </div>
        </div>

        {/* Body */}
        <div className="grid gap-4 px-4 py-5">
          <div className="card p-5">
            <p className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
              <Icon name="home" className="h-3.5 w-3.5" />
              {p.location || 'Location on request'}
            </p>
            <h1 className="mt-1.5 text-xl font-extrabold leading-tight tracking-tight text-slate-900 sm:text-2xl">
              {p.title}
            </h1>
            <p className="mt-1 text-2xl font-extrabold text-emerald-600 sm:text-3xl">
              {formatPrice(p.price)}
              {p.propertyFor === 'rent' && p.price != null && p.price < 1e5 ? (
                <span className="text-base font-semibold text-slate-400"> /month</span>
              ) : null}
            </p>

            {facts.length > 0 && (
              <div className="mt-5 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                {facts.map((f) => (
                  <div key={f.label} className="rounded-xl bg-slate-50 px-3 py-2.5">
                    <p className="text-[10px] font-bold uppercase tracking-wide text-slate-400">{f.label}</p>
                    <p className="mt-0.5 truncate text-sm font-bold text-slate-800" title={f.value}>
                      {f.value}
                    </p>
                  </div>
                ))}
              </div>
            )}

            {p.amenities?.length > 0 && (
              <div className="mt-5">
                <p className="label">Amenities</p>
                <div className="flex flex-wrap gap-1.5">
                  {p.amenities.map((a) => (
                    <span key={a} className="chip bg-emerald-50 text-emerald-700">{a}</span>
                  ))}
                </div>
              </div>
            )}

            {p.description && (
              <div className="mt-5 border-t border-slate-100 pt-4">
                <p className="label">Description</p>
                <p className="whitespace-pre-wrap text-sm leading-relaxed text-slate-600">
                  {p.description}
                </p>
              </div>
            )}

            {(p.tags?.length > 0 || p.contactPhone) && (
              <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-4">
                {p.tags?.map((t) => (
                  <span key={t} className="chip">{t}</span>
                ))}
                {p.contactPhone && (
                  <a
                    href={`tel:${p.contactPhone}`}
                    className="ml-auto flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-emerald-600"
                  >
                    <Icon name="phone" className="h-3.5 w-3.5" />
                    {p.contactName ? `${p.contactName} · ` : ''}
                    {p.contactPhone}
                  </a>
                )}
              </div>
            )}
          </div>

          {/* Agent card */}
          <div className="card flex flex-col items-center gap-3 p-5 text-center sm:flex-row sm:text-left">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-ink-900 text-lg font-extrabold text-white">
              {agentName.split(' ').map((w) => w[0]).slice(0, 2).join('').toUpperCase()}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-extrabold text-slate-900">{agentName}</p>
              <p className="text-xs text-slate-500">
                {agency}
                {phone ? ` · ${phone}` : ''}
              </p>
              <p className="mt-1 text-[11px] text-slate-400">
                Listed property — message for site visits & negotiations
              </p>
            </div>
            {phone && (
              <a href={chatLink} target="_blank" rel="noopener" className="btn-wa w-full !justify-center sm:w-auto">
                <WhatsAppIcon className="h-5 w-5" /> Chat on WhatsApp
              </a>
            )}
          </div>
        </div>
      </main>

      {/* Sticky mobile action bar */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-slate-200 bg-white/95 px-4 py-3 backdrop-blur">
        <div className="mx-auto flex max-w-3xl gap-2">
          <button onClick={copyDetails} className="btn-ghost flex-1">
            {copied ? <Icon name="check" className="h-4 w-4 text-emerald-600" /> : <Icon name="copy" className="h-4 w-4" />}
            {copied ? 'Copied' : 'Copy'}
          </button>
          {phone ? (
            <a href={chatLink} target="_blank" rel="noopener" className="btn-wa flex-[2] !justify-center">
              <WhatsAppIcon className="h-5 w-5" /> WhatsApp agent
            </a>
          ) : (
            <a href={`tel:${phone || ''}`} className="btn-dark flex-[2] !justify-center">
              <Icon name="phone" className="h-4 w-4" /> Contact agent
            </a>
          )}
        </div>
      </div>

      <p className="pb-4 text-center text-[11px] text-slate-400">
        Shared with ♥ by {agentName} · Powered by {agency}
      </p>
    </div>
  );
}
