'use client';

import { useEffect, useMemo, useState } from 'react';
import Icon, { WhatsAppIcon } from './Icon';
import PasteInbox from './PasteInbox';
import PropertyCard from './PropertyCard';
import PropertyForm from './PropertyForm';
import ShareModal from './ShareModal';
import CatalogueModal from './CatalogueModal';
import SettingsModal from './SettingsModal';
import { AVAILABILITY_OPTIONS, DEFAULT_SETTINGS, availabilityLabel, copyText, detailsText, emptyProperty, sharePath } from '@/lib/property';
import { useStoredState } from '@/lib/store';
import { demoProperties } from '@/lib/demo';

const TYPES = ['Flat', 'House', 'Villa', 'Plot', 'Shop', 'Office', 'Warehouse', 'PG', 'Penthouse', 'Builder Floor'];

export default function Dashboard() {
  const [properties, setProperties] = useStoredState('propdesk.properties.v1', []);
  const [settings, setSettings] = useStoredState('propdesk.settings.v1', DEFAULT_SETTINGS);
  const [ready, setReady] = useState(false);
  const [toast, setToast] = useState(null);
  const [shareP, setShareP] = useState(null);
  const [editing, setEditing] = useState(null); // property object | 'new' | null
  const [showSettings, setShowSettings] = useState(false);
  const [showCatalogue, setShowCatalogue] = useState(false);

  // filters
  const [q, setQ] = useState('');
  const [fFor, setFFor] = useState('all');
  const [fType, setFType] = useState('all');
  const [fBhk, setFBhk] = useState('all');
  const [fFurn, setFFurn] = useState('all');
  const [fAvail, setFAvail] = useState('all');
  const [fMin, setFMin] = useState('');
  const [fMax, setFMax] = useState('');
  const [sort, setSort] = useState('newest');

  // First visit: seed demo inventory so the app is instantly explorable.
  useEffect(() => {
    let seeded = false;
    try {
      seeded = localStorage.getItem('propdesk.seeded.v1') === '1';
    } catch {}
    if (!seeded) {
      try {
        localStorage.setItem('propdesk.seeded.v1', '1');
      } catch {}
      setProperties((prev) => (Array.isArray(prev) && prev.length ? prev : demoProperties()));
    }
    setReady(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 2400);
    return () => clearTimeout(t);
  }, [toast]);

  function notify(msg) {
    setToast({ msg, id: Date.now() + Math.random() });
  }

  function addMany(list) {
    setProperties((prev) => [
      ...list.map((p) => ({ ...emptyProperty(), ...p, updatedAt: Date.now() })),
      ...prev,
    ]);
  }

  function saveProperty(p) {
    setProperties((prev) => {
      const exists = prev.some((x) => x.id === p.id);
      if (exists) return prev.map((x) => (x.id === p.id ? p : x));
      return [p, ...prev];
    });
    setEditing(null);
    notify('Property saved ✓');
  }

  function removeProperty(p) {
    if (!confirm(`Delete “${p.title}”?`)) return;
    setProperties((prev) => prev.filter((x) => x.id !== p.id));
    notify('Deleted');
  }

  /** Mark a listing Available / Token Done / Sold from the card. */
  function setAvailability(p, availability) {
    setProperties((prev) =>
      prev.map((x) => (x.id === p.id ? { ...x, availability, updatedAt: Date.now() } : x))
    );
    notify(`“${p.title.slice(0, 30)}” → ${availabilityLabel(availability)} ✓`);
  }

  function dataAction({ type, data }) {
    if (type === 'export') {
      return { version: 1, exportedAt: new Date().toISOString(), properties, settings };
    }
    if (type === 'import') {
      if (Array.isArray(data?.properties)) setProperties(data.properties);
      if (data?.settings) setSettings({ ...DEFAULT_SETTINGS, ...data.settings });
      return true;
    }
    if (type === 'demo') setProperties(demoProperties());
    if (type === 'clear') setProperties([]);
    return true;
  }

  async function copyDetails(p) {
    const ok = await copyText(detailsText(p));
    notify(ok ? 'Details copied — paste anywhere ✓' : 'Copy failed');
  }

  function openClientView(p) {
    window.open(sharePath(enrich(p)), '_blank', 'noopener');
  }

  /** Embed the agent's identity so the client page works in any browser. */
  function enrich(p) {
    return {
      ...p,
      agentPhone: settings.agentPhone || p.agentPhone || '',
      agentName: settings.agentName || p.agentName || '',
      agencyName: settings.agencyName || p.agencyName || '',
    };
  }

  const filtered = useMemo(() => {
    let list = properties.slice();
    const needle = q.trim().toLowerCase();
    if (needle) {
      list = list.filter((p) =>
        [p.title, p.location, p.description, p.type, p.furnishing, p.contactName, ...(p.amenities || []), ...(p.tags || [])]
          .filter(Boolean)
          .join(' ')
          .toLowerCase()
          .includes(needle)
      );
    }
    if (fFor !== 'all') list = list.filter((p) => p.propertyFor === fFor);
    if (fType !== 'all') list = list.filter((p) => p.type === fType);
    if (fBhk !== 'all') {
      const n = Number(fBhk);
      list = list.filter((p) => (n === 5 ? (p.bhk || 0) >= 5 : p.bhk === n));
    }
    if (fFurn !== 'all') list = list.filter((p) => p.furnishing === fFurn);
    if (fAvail !== 'all') list = list.filter((p) => (p.availability || 'available') === fAvail);
    if (fMin) list = list.filter((p) => (p.price || 0) >= Number(fMin));
    if (fMax) list = list.filter((p) => (p.price || 0) <= Number(fMax));

    if (sort === 'price-asc') list.sort((a, b) => (a.price || 0) - (b.price || 0));
    else if (sort === 'price-desc') list.sort((a, b) => (b.price || 0) - (a.price || 0));
    else if (sort === 'title') list.sort((a, b) => a.title.localeCompare(b.title));
    else list.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
    return list;
  }, [properties, q, fFor, fType, fBhk, fFurn, fAvail, fMin, fMax, sort]);

  const stats = useMemo(
    () => ({
      total: properties.length,
      rent: properties.filter((p) => p.propertyFor === 'rent').length,
      sale: properties.filter((p) => p.propertyFor === 'sale').length,
    }),
    [properties]
  );

  const hasFilters =
    q || fFor !== 'all' || fType !== 'all' || fBhk !== 'all' || fFurn !== 'all' || fAvail !== 'all' || fMin || fMax;

  function clearFilters() {
    setQ(''); setFFor('all'); setFType('all'); setFBhk('all');
    setFFurn('all'); setFAvail('all'); setFMin(''); setFMax(''); setSort('newest');
  }

  return (
    <div className="min-h-screen">
      {/* Header */}
      <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/85 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-ink-900 text-white">
              <Icon name="home" className="h-5 w-5" />
            </span>
            <div className="leading-tight">
              <p className="text-sm font-extrabold tracking-tight text-slate-900">
                {settings.agencyName || 'PropDesk'}
              </p>
              <p className="text-[11px] text-slate-500">
                {settings.agentName ? `Agent workspace · ${settings.agentName}` : 'Agent workspace'}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <div className="hidden gap-1.5 sm:flex">
              <span className="chip">{stats.total} total</span>
              <span className="chip bg-sky-50 text-sky-700">{stats.rent} rent</span>
              <span className="chip bg-emerald-50 text-emerald-700">{stats.sale} sale</span>
            </div>
            <button
              onClick={() => setShowCatalogue(true)}
              className="flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-2.5 text-xs font-bold text-slate-600 transition hover:bg-slate-50"
              title="Share all properties via one catalogue link"
            >
              <Icon name="grid" className="h-4 w-4" />
              <span className="hidden sm:inline">Catalogue</span>
            </button>
            <button
              onClick={() => setShowSettings(true)}
              className="rounded-xl border border-slate-200 p-2.5 text-slate-600 transition hover:bg-slate-50"
              title="Settings"
            >
              <Icon name="gear" className="h-5 w-5" />
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto grid max-w-6xl gap-5 px-4 py-5">
        {/* Stats (mobile) */}
        <div className="flex gap-2 sm:hidden">
          <span className="chip flex-1 justify-center">{stats.total} total</span>
          <span className="chip flex-1 justify-center bg-sky-50 text-sky-700">{stats.rent} rent</span>
          <span className="chip flex-1 justify-center bg-emerald-50 text-emerald-700">{stats.sale} sale</span>
        </div>

        {/* Paste inbox */}
        <PasteInbox onAddMany={addMany} notify={notify} />

        {/* Inventory */}
        <section>
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <h2 className="flex items-center gap-2 text-sm font-bold text-slate-900">
              <Icon name="grid" className="h-4 w-4 text-slate-400" />
              Inventory
              <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-bold text-slate-500">
                {filtered.length}
                {hasFilters ? ` / ${properties.length}` : ''}
              </span>
            </h2>
            <button onClick={() => setEditing('new')} className="btn-primary !py-2 text-xs">
              <Icon name="plus" className="h-4 w-4" /> Add manually
            </button>
          </div>

          {/* Search + filters */}
          <div className="card mb-4 p-3">
            <div className="relative">
              <Icon name="search" className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Search title, location, amenities…"
                className="field !pl-9"
              />
            </div>
            <div className="mt-2.5 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
              <select value={fFor} onChange={(e) => setFFor(e.target.value)} className="field !py-2 text-xs">
                <option value="all">Rent + Sale</option>
                <option value="sale">For Sale</option>
                <option value="rent">For Rent</option>
              </select>
              <select value={fType} onChange={(e) => setFType(e.target.value)} className="field !py-2 text-xs">
                <option value="all">All types</option>
                {TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
              </select>
              <select value={fBhk} onChange={(e) => setFBhk(e.target.value)} className="field !py-2 text-xs">
                <option value="all">Any BHK</option>
                {[1, 2, 3, 4].map((n) => <option key={n} value={n}>{n} BHK</option>)}
                <option value="5">5+ BHK</option>
              </select>
              <select value={fFurn} onChange={(e) => setFFurn(e.target.value)} className="field !py-2 text-xs">
                <option value="all">Any furnishing</option>
                {['Unfurnished', 'Semi Furnished', 'Furnished', 'Fully Furnished'].map((f) => (
                  <option key={f} value={f}>{f}</option>
                ))}
              </select>
              <select value={fAvail} onChange={(e) => setFAvail(e.target.value)} className="field !py-2 text-xs">
                <option value="all">Any availability</option>
                {AVAILABILITY_OPTIONS.map((o) => (
                  <option key={o.value} value={o.value}>{o.label}</option>
                ))}
              </select>
              <input
                type="number" inputMode="numeric" placeholder="Min ₹" value={fMin}
                onChange={(e) => setFMin(e.target.value)} className="field !py-2 text-xs"
              />
              <input
                type="number" inputMode="numeric" placeholder="Max ₹" value={fMax}
                onChange={(e) => setFMax(e.target.value)} className="field !py-2 text-xs"
              />
              <select value={sort} onChange={(e) => setSort(e.target.value)} className="field !py-2 text-xs">
                <option value="newest">Newest first</option>
                <option value="price-asc">Price: low → high</option>
                <option value="price-desc">Price: high → low</option>
                <option value="title">Title A–Z</option>
              </select>
              {hasFilters ? (
                <button onClick={clearFilters} className="btn-ghost !py-2 text-xs">
                  <Icon name="x" className="h-3.5 w-3.5" /> Reset filters
                </button>
              ) : (
                <div className="hidden items-center justify-center gap-1 text-[11px] text-slate-400 lg:flex">
                  <Icon name="filter" className="h-3.5 w-3.5" /> filters
                </div>
              )}
            </div>
          </div>

          {/* Grid */}
          {!ready ? (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="card h-72 animate-pulse bg-slate-100" />
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <div className="card flex flex-col items-center justify-center px-6 py-14 text-center">
              <span className="mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-3xl">
                {properties.length ? '🔍' : '🏠'}
              </span>
              <p className="text-sm font-bold text-slate-900">
                {properties.length ? 'No properties match those filters' : 'Your inventory is empty'}
              </p>
              <p className="mt-1 max-w-sm text-xs text-slate-500">
                {properties.length
                  ? 'Try clearing the search or filters above.'
                  : 'Paste WhatsApp messages above, add manually, or load the demo inventory from ⚙️ settings.'}
              </p>
              {properties.length ? (
                <button onClick={clearFilters} className="btn-ghost mt-4 !py-2 text-xs">Clear filters</button>
              ) : (
                <button onClick={() => setEditing('new')} className="btn-primary mt-4 !py-2 text-xs">
                  <Icon name="plus" className="h-4 w-4" /> Add your first property
                </button>
              )}
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {filtered.map((p) => (
                <PropertyCard
                  key={p.id}
                  p={p}
                  onEdit={() => setEditing(p)}
                  onDelete={() => removeProperty(p)}
                  onShare={() => setShareP(p)}
                  onCopyDetails={() => copyDetails(p)}
                  onOpen={() => openClientView(p)}
                  onSetAvailability={(v) => setAvailability(p, v)}
                />
              ))}
            </div>
          )}
        </section>

        <footer className="pb-6 pt-2 text-center text-[11px] text-slate-400">
          Paste → auto-extract → filter → share link or auto-drafted WhatsApp message 🏠
        </footer>
      </main>

      {/* Modals */}
      {editing && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/50 backdrop-blur-sm sm:items-center sm:p-4"
          onClick={() => setEditing(null)}
        >
          <div
            className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-t-3xl bg-white p-5 shadow-pop sm:rounded-3xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-900">
                {editing === 'new' ? 'Add property' : 'Edit property'}
              </h3>
              <button onClick={() => setEditing(null)} className="rounded-full p-2 text-slate-400 hover:bg-slate-100">
                <Icon name="x" className="h-5 w-5" />
              </button>
            </div>
            <PropertyForm
              initial={editing === 'new' ? emptyProperty() : editing}
              onSave={saveProperty}
              onCancel={() => setEditing(null)}
            />
          </div>
        </div>
      )}

      {shareP && (
        <ShareModal
          p={enrich(shareP)}
          settings={settings}
          onClose={() => setShareP(null)}
          notify={notify}
        />
      )}

      {showCatalogue && (
        <CatalogueModal
          properties={properties}
          settings={settings}
          onClose={() => setShowCatalogue(false)}
          notify={notify}
        />
      )}

      {showSettings && (
        <SettingsModal
          settings={settings}
          onClose={() => setShowSettings(false)}
          onSave={setSettings}
          onDataAction={dataAction}
          notify={notify}
        />
      )}

      {/* Toast */}
      {toast && (
        <div
          key={toast.id}
          className="fixed bottom-5 left-1/2 z-[60] -translate-x-1/2 rounded-full bg-ink-900 px-4 py-2.5 text-sm font-semibold text-white shadow-pop"
        >
          {toast.msg}
        </div>
      )}
    </div>
  );
}
