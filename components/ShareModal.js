'use client';

import { useEffect, useState } from 'react';
import Icon, { WhatsAppIcon } from './Icon';
import {
  absoluteShareUrl,
  copyText,
  detailsText,
  waDirectLink,
  whatsappDraft,
} from '@/lib/property';

export default function ShareModal({ p, onClose, notify, settings }) {
  const [origin, setOrigin] = useState('');

  useEffect(() => {
    setOrigin(window.location.origin);
    const onKey = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [onClose]);

  const url = origin ? absoluteShareUrl(p, origin) : '';
  const message = whatsappDraft(p, url);
  const details = detailsText(p);
  const agentPhone = p.agentPhone || settings?.agentPhone || p.contactPhone;

  async function copy(text, label) {
    const ok = await copyText(text);
    notify(ok ? `${label} copied ✓` : 'Copy failed — select and copy manually');
  }

  async function shareNative() {
    try {
      await navigator.share({ title: p.title, text: message, url });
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
            <h3 className="text-base font-bold text-slate-900">Share property</h3>
            <p className="text-xs text-slate-500">Link carries all details — clients need no app</p>
          </div>
          <button onClick={onClose} className="rounded-full p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700">
            <Icon name="x" className="h-5 w-5" />
          </button>
        </div>

        {/* Client link */}
        <div className="rounded-2xl border border-slate-200 bg-slate-50 p-3">
          <p className="label mb-1.5">Property link</p>
          <div className="flex gap-2">
            <input readOnly value={url} className="field flex-1 !bg-white text-xs" onFocus={(e) => e.target.select()} />
            <button onClick={() => copy(url, 'Link')} className="btn-dark !px-3">
              <Icon name="copy" />
            </button>
          </div>
        </div>

        {/* WhatsApp draft preview */}
        <div className="mt-4">
          <p className="label">Auto-drafted WhatsApp message</p>
          <div className="rounded-2xl rounded-tl-md bg-[#dcf8c6] p-3 text-[13px] leading-relaxed text-slate-800 shadow-inner">
            <span className="whitespace-pre-wrap">{message}</span>
            <span className="mt-2 block text-right text-[10px] text-slate-500">
              {new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} ✓✓
            </span>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-2">
          <button
            onClick={() => window.open(waDirectLink(agentPhone, message), '_blank', 'noopener')}
            className="btn-wa col-span-2 !justify-center"
          >
            <WhatsAppIcon className="h-5 w-5" /> Send on WhatsApp
          </button>
          <button onClick={() => copy(message, 'Message')} className="btn-ghost">
            <Icon name="copy" /> Copy message
          </button>
          <button onClick={() => copy(details, 'Details')} className="btn-ghost">
            <Icon name="copy" /> Copy details
          </button>
          <button onClick={() => copy(url, 'Link')} className="btn-ghost">
            <Icon name="link" /> Copy link
          </button>
          <button onClick={shareNative} className="btn-ghost" title="Device share sheet">
            <Icon name="share" /> More…
          </button>
        </div>

        <p className="mt-3 text-center text-[11px] text-slate-400">
          The client opens the link and sees a clean listing page with a “Chat on WhatsApp” button.
        </p>
      </div>
    </div>
  );
}
