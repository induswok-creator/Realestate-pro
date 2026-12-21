'use client';

import { useState } from 'react';
import Icon, { WhatsAppIcon } from './Icon';
import {
  bhkLabel,
  clientWhatsAppMessage,
  copyText,
  formatArea,
  formatPrice,
  waDirectLink,
} from '@/lib/property';

const TYPE_EMOJI = {
  Flat: '🏢', House: '🏠', Villa: '🏡', Plot: '🟩', Shop: '🏪',
  Office: '🏬', Warehouse: '🏭', PG: '🛏️', Penthouse: '🌆', 'Builder Floor': '🏗️',
};

/**
 * Client-facing listing page — deliberately different from the agent workspace
 * (dark agency header, brochure layout, single call-to-action: WhatsApp the agent
 * with the property details pre-filled in the message).
 */
export default function PublicProperty({ p, settings, shareUrl }) {
  const [copied, setCopied] = useState(false);
  const agentName = p.agentName || settings?.agentName || p.contactName || 'Your Agent';
  const greetName = p.agentName || settings?.agentName || '';
  const agency = p.agencyName || settings?.agencyName || 'PropDesk';
  const phone = p.agentPhone || settings?.agentPhone || p.contactPhone || '';

  const link = shareUrl || (typeof window !== 'undefined' ? window.location.href : '');
  const message = clientWhatsAppMessage(p, link, greetName);
  const chatLink = waDirectLink(phone, message);
  const avail = p.availability || 'available';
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

  async function copyLink() {
    const ok = await copyText(link);
    setCopied(ok);
    if (ok) setTimeout(() => setCopied(false), 1800);
  }

  return (
    <div className="min-h-screen bg-slate-50 pb-24">
      {/* Dark agency header — client view, not the workspace */}
      <header className="sticky top-0 z-40 bg-ink-900 text-white">
        <div className="mx-auto flex max-w-3xl items-center justify-between px-4 py-3">
          <div className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/10">
              <Icon name="home" className="h-4 w-4" />
            </span>
            <div className="leading-tight">
              <p className="text-sm font-extrabold">{agency}</p>
              <p className="text-[10px] font-medium text-white/55">Property listing</p>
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

      <main className="mx-auto max-w-3xl">
        {/* Hero */}
        <div className="relative h-56 overflow-hidden bg-gradient-to-br from-slate-200 to-slate-300 sm:h-80">
          {p.image ? (
            <img
              src={p.image}
              alt={p.title}
              className={`h-full w-full object-cover ${avail === 'sold' ? 'grayscale' : ''}`}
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
                avail === 'sold'
                  ? 'bg-red-600 text-white'
                  : avail === 'token'
                    ? 'bg-amber-500 text-white'
                    : 'bg-white/95 text-emerald-700'
              }`}
            >
              {avail === 'sold' ? 'Sold' : avail === 'token' ? 'Token Done' : 'Available'}
            </span>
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
          {avail === 'sold' && (
            <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-center">
              <p className="text-sm font-extrabold text-red-600">This property has been SOLD</p>
              <p className="mt-0.5 text-xs text-red-500">
                Message the agent for similar options — details below are for reference.
              </p>
            </div>
          )}
          {avail === 'token' && (
            <div className="rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-center">
              <p className="text-sm font-extrabold text-amber-700">Token done — under booking</p>
              <p className="mt-0.5 text-xs text-amber-600">
                Ask the agent about similar available properties.
              </p>
            </div>
          )}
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

            {p.tags?.length > 0 && (
              <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-4">
                {p.tags.map((t) => (
                  <span key={t} className="chip">{t}</span>
                ))}
              </div>
            )}
          </div>

          {/* Primary CTA — WhatsApp the agent with details pre-filled */}
          <div className="card border-emerald-200 p-5 text-center">
            <p className="text-xs font-bold uppercase tracking-wide text-emerald-600">
              Interested in this property?
            </p>
            <h2 className="mt-1 text-lg font-extrabold text-slate-900">
              WhatsApp {agentName === 'Your Agent' ? 'the agent' : agentName}
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              The property details are pre-filled in the message — just hit send.
            </p>
            {phone && (
              <a
                href={chatLink}
                target="_blank"
                rel="noopener"
                className="btn-wa mt-4 w-full !justify-center !py-3 text-sm"
              >
                <WhatsAppIcon className="h-5 w-5" /> Chat on WhatsApp
              </a>
            )}
            {phone && (
              <a
                href={`tel:${phone}`}
                className="btn-ghost mt-2 w-full !justify-center !py-2.5 text-sm"
              >
                <Icon name="phone" className="h-4 w-4" /> Or call {phone}
              </a>
            )}
            {!phone && (
              <p className="mt-3 rounded-xl bg-slate-50 px-3 py-2.5 text-xs text-slate-500">
                Contact details will be added by the agent shortly.
              </p>
            )}
          </div>

          {/* Presented by */}
          <div className="card flex flex-col items-center gap-3 p-5 text-center sm:flex-row sm:text-left">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-ink-900 text-lg font-extrabold text-white">
              {agentName.split(' ').map((w) => w[0]).slice(0, 2).join('').toUpperCase()}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-[10px] font-bold uppercase tracking-wide text-slate-400">Presented by</p>
              <p className="text-sm font-extrabold text-slate-900">{agentName}</p>
              <p className="text-xs text-slate-500">
                {agency}
                {phone ? ` · ${phone}` : ''}
              </p>
            </div>
            {phone && (
              <a href={chatLink} target="_blank" rel="noopener" className="btn-wa w-full !justify-center sm:w-auto">
                <WhatsAppIcon className="h-5 w-5" /> Message
              </a>
            )}
          </div>
        </div>
      </main>

      {/* Sticky mobile action bar */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-slate-200 bg-white/95 px-4 py-3 backdrop-blur">
        <div className="mx-auto flex max-w-3xl gap-2">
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
        Listed on {agency} · Presented by {agentName}
      </p>
    </div>
  );
}
