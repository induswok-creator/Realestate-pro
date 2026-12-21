'use client';

import Icon, { WhatsAppIcon } from './Icon';
import { AVAILABILITY_OPTIONS, bhkLabel, formatArea, formatPrice } from '@/lib/property';

const TYPE_EMOJI = {
  Flat: '🏢', House: '🏠', Villa: '🏡', Plot: '🟩', Shop: '🏪',
  Office: '🏬', Warehouse: '🏭', PG: '🛏️', Penthouse: '🌆', 'Builder Floor': '🏗️',
};

export default function PropertyCard({
  p,
  onEdit,
  onDelete,
  onShare,
  onCopyDetails,
  onOpen,
  onSetAvailability,
}) {
  const emoji = TYPE_EMOJI[p.type] || '🏠';
  const facts = [bhkLabel(p), formatArea(p), p.furnishing].filter(Boolean);
  const avail = p.availability || 'available';

  const AVAIL_CHIP = {
    available: 'bg-white/95 text-emerald-700',
    token: 'bg-amber-500 text-white',
    sold: 'bg-red-600 text-white',
  };

  return (
    <article className="card group flex flex-col overflow-hidden">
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
            <div className="flex h-full items-center justify-center text-5xl">{emoji}</div>
          )}
          <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
            <span className={`rounded-full px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide shadow-sm ${AVAIL_CHIP[avail] || AVAIL_CHIP.available}`}>
              {avail === 'token' ? '🟡 Token Done' : avail === 'sold' ? '🔴 Sold' : '✅ Available'}
            </span>
            <span
            className={`rounded-full px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide shadow-sm ${
              p.propertyFor === 'rent' ? 'bg-sky-500 text-white' : 'bg-emerald-600 text-white'
            }`}
          >
            {p.propertyFor === 'rent' ? 'For Rent' : 'For Sale'}
          </span>
          {p.status && (
            <span className="rounded-full bg-white/95 px-2.5 py-1 text-[11px] font-semibold text-slate-700 shadow-sm">
              {p.status}
            </span>
          )}
        </div>
        <button
          onClick={onOpen}
          title="Open client view"
          className="absolute right-3 top-3 rounded-full bg-white/95 p-2 text-slate-600 shadow-sm opacity-0 transition hover:text-emerald-600 group-hover:opacity-100 focus:opacity-100"
        >
          <Icon name="eye" />
        </button>
      </div>

      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-start justify-between gap-3">
          <h3 className="line-clamp-2 text-sm font-bold leading-snug text-slate-900">{p.title}</h3>
        </div>
        <p className="mt-1 flex items-center gap-1 text-xs text-slate-500">
          <Icon name="home" className="h-3.5 w-3.5 shrink-0" />
          <span className="truncate">{p.location || 'Location not set'}</span>
        </p>

        <p className="mt-3 text-lg font-extrabold tracking-tight text-slate-900">
          {formatPrice(p.price)}
          {p.propertyFor === 'rent' && p.price != null && p.price < 1e5 && (
            <span className="text-xs font-semibold text-slate-400"> /month</span>
          )}
        </p>

        <div className="mt-2 flex flex-wrap gap-1.5">
          {facts.map((f) => (
            <span key={f} className="chip">{f}</span>
          ))}
          {p.amenities?.slice(0, 2).map((a) => (
            <span key={a} className="chip bg-emerald-50 text-emerald-700">{a}</span>
          ))}
        </div>

        <div className="mt-3 flex items-center gap-2">
          <span className="text-[10px] font-bold uppercase tracking-wide text-slate-400">Mark</span>
          <select
            value={avail}
            onChange={(e) => onSetAvailability?.(e.target.value)}
            aria-label={`Availability of ${p.title}`}
            className="field flex-1 !py-1.5 text-xs font-semibold"
          >
            {AVAILABILITY_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>{o.label}</option>
            ))}
          </select>
        </div>

        <div className="mt-3 flex gap-1.5 border-t border-slate-100 pt-3">
          <button
            onClick={onCopyDetails}
            title="Copy details"
            className="flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-slate-100 px-2 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-200"
          >
            <Icon name="copy" className="h-3.5 w-3.5" /> Copy
          </button>
          <button
            onClick={onShare}
            title="Share link & WhatsApp draft"
            className="flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-[#25D366] px-2 py-2 text-xs font-semibold text-white transition hover:bg-[#1fb855]"
          >
            <WhatsAppIcon className="h-3.5 w-3.5" /> Share
          </button>
          <button
            onClick={onEdit}
            title="Edit"
            className="rounded-lg border border-slate-200 p-2 text-slate-500 transition hover:border-emerald-300 hover:text-emerald-600"
          >
            <Icon name="edit" className="h-3.5 w-3.5" />
          </button>
          <button
            onClick={onDelete}
            title="Delete"
            className="rounded-lg border border-slate-200 p-2 text-slate-500 transition hover:border-red-300 hover:text-red-600"
          >
            <Icon name="trash" className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </article>
  );
}
