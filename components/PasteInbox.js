'use client';

import { useState } from 'react';
import Icon from './Icon';
import PropertyForm from './PropertyForm';
import { parseWhatsAppPaste } from '@/lib/parse';
import { formatPrice, bhkLabel, formatArea } from '@/lib/property';
import { SAMPLE_PASTE } from '@/lib/demo';

function ParsedPreview({ draft, index, onAdd, onRemove }) {
  const [editing, setEditing] = useState(false);
  const [local, setLocal] = useState(draft);

  const chips = [
    formatPrice(draft.price),
    draft.propertyFor === 'rent' ? 'Rent' : 'Sale',
    bhkLabel(draft),
    draft.type,
    formatArea(draft),
    draft.furnishing,
    draft.location,
    draft.floor,
    draft.contactPhone,
  ].filter(Boolean);

  if (editing) {
    return (
      <div className="rounded-2xl border border-emerald-200 bg-emerald-50/40 p-4">
        <div className="mb-3 flex items-center justify-between">
          <p className="text-xs font-bold uppercase tracking-wide text-emerald-700">
            Edit #{index + 1} before saving
          </p>
          <button onClick={() => setEditing(false)} className="text-xs font-semibold text-slate-500 hover:text-slate-700">
            Close editor
          </button>
        </div>
        <PropertyForm
          initial={local}
          compact
          onCancel={() => setEditing(false)}
          onSave={(p) => {
            onAdd(p);
          }}
        />
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-sm font-bold text-slate-900">{draft.title || 'Untitled property'}</p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {chips.map((c, i) => (
              <span key={`${c}_${i}`} className="chip">{c}</span>
            ))}
          </div>
        </div>
        <span className="shrink-0 rounded-md bg-emerald-50 px-2 py-1 text-[10px] font-bold uppercase tracking-wide text-emerald-600">
          Parsed
        </span>
      </div>
      {draft.description && (
        <p className="mt-3 line-clamp-2 rounded-lg bg-slate-50 px-3 py-2 text-xs text-slate-500">
          {draft.description}
        </p>
      )}
      <div className="mt-3 flex gap-2">
        <button onClick={() => onAdd(local)} className="btn-primary flex-1 !py-2 text-xs">
          <Icon name="plus" className="h-3.5 w-3.5" /> Add to inventory
        </button>
        <button onClick={() => setEditing(true)} className="btn-ghost !py-2 text-xs">
          <Icon name="edit" className="h-3.5 w-3.5" /> Edit
        </button>
        <button
          onClick={() => onRemove()}
          className="btn-ghost !py-2 text-xs !text-slate-400 hover:!text-red-500"
          title="Discard"
        >
          <Icon name="x" className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}

export default function PasteInbox({ onAddMany, notify }) {
  const [text, setText] = useState('');
  const [drafts, setDrafts] = useState([]);

  function extract() {
    if (!text.trim()) {
      notify('Paste a WhatsApp message first ✏️');
      return;
    }
    const parsed = parseWhatsAppPaste(text);
    if (!parsed.length) {
      notify('Nothing property-like found in that text 🤔');
      return;
    }
    setDrafts(parsed);
    notify(`Extracted ${parsed.length} propert${parsed.length > 1 ? 'ies' : 'y'} ✨`);
  }

  function addOne(p, idx) {
    onAddMany([p]);
    setDrafts((d) => d.filter((_, i) => i !== idx));
    notify('Added to inventory ✓');
    if (drafts.length === 1) setText('');
  }

  function addAll() {
    if (!drafts.length) return;
    onAddMany(drafts);
    notify(`Added ${drafts.length} propert${drafts.length > 1 ? 'ies' : 'y'} ✓`);
    setDrafts([]);
    setText('');
  }

  return (
    <section className="card p-4 sm:p-5">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
            <Icon name="inbox" className="h-5 w-5" />
          </span>
          <div>
            <h2 className="text-sm font-bold text-slate-900">WhatsApp Inbox</h2>
            <p className="text-xs text-slate-500">Paste messages — details are auto-extracted</p>
          </div>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => { setText(SAMPLE_PASTE); setDrafts([]); }}
            className="btn-ghost !py-1.5 text-xs"
          >
            Try sample
          </button>
          {text && (
            <button
              onClick={() => { setText(''); setDrafts([]); }}
              className="btn-ghost !py-1.5 text-xs"
            >
              Clear
            </button>
          )}
        </div>
      </div>

      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder={`Paste WhatsApp chat here, e.g.\n\n[21/12/26, 9:14 am] Rahul: 2 BHK flat in Andheri West\n₹2.85 Cr | 1050 sqft | 7th floor\nSemi-furnished, lift, gym\nCall - 9820012345`}
        className="field min-h-[130px] resize-y font-mono text-[13px] leading-relaxed"
      />

      <div className="mt-3 flex flex-wrap items-center gap-2">
        <button onClick={extract} className="btn-primary">
          <Icon name="spark" className="h-4 w-4" /> Auto-extract details
        </button>
        {drafts.length > 1 && (
          <button onClick={addAll} className="btn-dark">
            <Icon name="plus" className="h-4 w-4" /> Add all ({drafts.length})
          </button>
        )}
        <p className="text-[11px] text-slate-400">
          Works with exports, copied threads & plain text
        </p>
      </div>

      {drafts.length > 0 && (
        <div className="mt-4 grid gap-3">
          {drafts.map((d, i) => (
            <ParsedPreview
              key={`${d.title}_${i}`}
              draft={d}
              index={i}
              onAdd={(p) => addOne(p, i)}
              onRemove={() => setDrafts((arr) => arr.filter((_, j) => j !== i))}
            />
          ))}
        </div>
      )}
    </section>
  );
}
