'use client';

import { useRef, useState } from 'react';
import Icon from './Icon';

export default function SettingsModal({ settings, onClose, onSave, onDataAction, notify }) {
  const [form, setForm] = useState(settings);
  const fileRef = useRef(null);

  function save() {
    onSave(form);
    notify('Settings saved ✓');
    onClose();
  }

  function exportData() {
    const payload = onDataAction({ type: 'export' });
    if (!payload) return;
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `propdesk-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(a.href);
    notify('Backup downloaded ✓');
  }

  function importData(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const data = JSON.parse(reader.result);
        onDataAction({ type: 'import', data });
        notify('Backup imported ✓');
        onClose();
      } catch {
        notify('That file is not a valid backup ❌');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/50 backdrop-blur-sm sm:items-center sm:p-4"
      onClick={onClose}
    >
      <div
        className="max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-t-3xl bg-white p-5 shadow-pop sm:rounded-3xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-4 flex items-center justify-between">
          <h3 className="text-base font-bold text-slate-900">Agent settings</h3>
          <button onClick={onClose} className="rounded-full p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700">
            <Icon name="x" className="h-5 w-5" />
          </button>
        </div>

        <div className="grid gap-3">
          <div>
            <label className="label">Your name</label>
            <input
              className="field"
              placeholder="Rahul Sharma"
              value={form.agentName}
              onChange={(e) => setForm({ ...form, agentName: e.target.value })}
            />
          </div>
          <div>
            <label className="label">WhatsApp number (with country code)</label>
            <input
              className="field"
              placeholder="+91 98200 12345"
              value={form.agentPhone}
              onChange={(e) => setForm({ ...form, agentPhone: e.target.value })}
            />
            <p className="mt-1 text-[11px] text-slate-400">
              Used for the client page’s “Chat on WhatsApp” button
            </p>
          </div>
          <div>
            <label className="label">Agency / brand name</label>
            <input
              className="field"
              placeholder="PropDesk"
              value={form.agencyName}
              onChange={(e) => setForm({ ...form, agencyName: e.target.value })}
            />
          </div>
        </div>

        <div className="mt-5 rounded-2xl border border-slate-200 p-3">
          <p className="label">Your data</p>
          <p className="mb-3 text-[11px] text-slate-500">
            Properties are stored privately in this browser. Back up regularly if you use multiple devices.
          </p>
          <div className="flex flex-wrap gap-2">
            <button onClick={exportData} className="btn-ghost !py-2 text-xs">
              <Icon name="download" className="h-3.5 w-3.5" /> Export backup
            </button>
            <button onClick={() => fileRef.current?.click()} className="btn-ghost !py-2 text-xs">
              <Icon name="upload" className="h-3.5 w-3.5" /> Import backup
            </button>
            <input ref={fileRef} type="file" accept="application/json" className="hidden" onChange={importData} />
            <button
              onClick={() => { onDataAction({ type: 'demo' }); notify('Demo properties loaded ✓'); onClose(); }}
              className="btn-ghost !py-2 text-xs"
            >
              <Icon name="spark" className="h-3.5 w-3.5" /> Load demo
            </button>
            <button
              onClick={() => {
                if (confirm('Delete ALL properties from this browser? This cannot be undone.')) {
                  onDataAction({ type: 'clear' });
                  notify('All properties deleted');
                  onClose();
                }
              }}
              className="btn-ghost !py-2 text-xs !text-red-500 hover:!bg-red-50"
            >
              <Icon name="trash" className="h-3.5 w-3.5" /> Clear all
            </button>
          </div>
        </div>

        <button onClick={save} className="btn-primary mt-5 w-full">
          Save settings
        </button>
      </div>
    </div>
  );
}
