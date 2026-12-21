'use client';

import { useState } from 'react';
import { FURNISHING_OPTIONS, PROPERTY_TYPES, parsePriceToNumber } from '@/lib/parse';
import { formatPrice, emptyProperty } from '@/lib/property';

const FIELDS = [
  { key: 'title', label: 'Title', placeholder: '2 BHK Sea-View Flat in Andheri West', wide: true },
  { key: 'location', label: 'Location', placeholder: 'Andheri West, Mumbai' },
  {
    key: 'propertyFor', label: 'Listing type', type: 'select',
    options: [
      { value: 'sale', label: 'For Sale' },
      { value: 'rent', label: 'For Rent' },
    ],
  },
  { key: 'priceInput', label: 'Price (₹)', placeholder: '2.85 Cr / 85 L / 45000' },
  { key: 'type', label: 'Property type', type: 'select', options: PROPERTY_TYPES.map((t) => ({ value: t, label: t })) },
  { key: 'bhk', label: 'BHK', type: 'number', placeholder: '2' },
  { key: 'area', label: 'Area', type: 'number', placeholder: '1050' },
  {
    key: 'areaUnit', label: 'Unit', type: 'select',
    options: [
      { value: 'sqft', label: 'sqft' },
      { value: 'sq yd', label: 'sq yd' },
      { value: 'gaj', label: 'gaj' },
    ],
  },
  { key: 'furnishing', label: 'Furnishing', type: 'select', options: ['', ...FURNISHING_OPTIONS].map((v) => ({ value: v, label: v || 'Select' })) },
  { key: 'floor', label: 'Floor', placeholder: '7th Floor' },
  { key: 'age', label: 'Age', placeholder: '2 Years Old' },
  { key: 'facing', label: 'Facing', placeholder: 'East Facing' },
  {
    key: 'status', label: 'Status', type: 'select',
    options: ['', 'Ready to Move', 'Under Construction', 'New Launch', 'Resale'].map((v) => ({ value: v, label: v || 'Select' })),
  },
  { key: 'contactPhone', label: 'Owner / contact phone', placeholder: '+91 98200 12345' },
  { key: 'contactName', label: 'Contact name', placeholder: 'Rahul Estates' },
  { key: 'image', label: 'Photo URL', placeholder: 'https://… or /demo/andheri-flat.jpg', wide: true },
  { key: 'description', label: 'Description', type: 'textarea', placeholder: 'Full property notes…', wide: true },
  { key: 'amenities', label: 'Amenities (comma separated)', placeholder: 'Lift, Parking, Gym', wide: true },
];

function toFormState(p) {
  return {
    ...emptyProperty(),
    ...p,
    priceInput: p.price != null ? String(p.price) : '',
    amenities: Array.isArray(p.amenities) ? p.amenities.join(', ') : '',
    tags: Array.isArray(p.tags) ? p.tags : [],
  };
}

export default function PropertyForm({ initial, onSave, onCancel, compact = false }) {
  const [form, setForm] = useState(() => toFormState(initial || emptyProperty()));
  const [error, setError] = useState('');

  function set(key, value) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  function submit(e) {
    e?.preventDefault();
    if (!form.title.trim()) return setError('Title is required.');
    const price = form.priceInput.trim() ? parsePriceToNumber(form.priceInput) : null;
    if (form.priceInput.trim() && price == null) return setError('Could not read the price. Try 2.85 Cr, 85 L or 45000.');
    const property = {
      ...form,
      price,
      bhk: form.bhk === '' || form.bhk == null ? null : Number(form.bhk),
      area: form.area === '' || form.area == null ? null : Number(form.area),
      amenities: form.amenities
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      title: form.title.trim(),
      location: form.location.trim(),
      description: form.description.trim(),
      updatedAt: Date.now(),
    };
    delete property.priceInput;
    onSave(property);
  }

  const gridCls = compact
    ? 'grid grid-cols-2 gap-3'
    : 'grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3';

  return (
    <form onSubmit={submit} className={gridCls}>
      {FIELDS.map((f) => {
        const cls = f.wide ? 'sm:col-span-2 lg:col-span-3' : '';
        const value = form[f.key] ?? '';
        return (
          <div key={f.key} className={cls}>
            <label className="label">{f.label}</label>
            {f.type === 'select' ? (
              <select className="field" value={value} onChange={(e) => set(f.key, e.target.value)}>
                {f.options.map((o) => (
                  <option key={o.value} value={o.value}>{o.label}</option>
                ))}
              </select>
            ) : f.type === 'textarea' ? (
              <textarea
                className="field min-h-[96px] resize-y"
                placeholder={f.placeholder}
                value={value}
                onChange={(e) => set(f.key, e.target.value)}
              />
            ) : (
              <input
                className="field"
                type={f.type === 'number' ? 'number' : 'text'}
                inputMode={f.key === 'priceInput' ? 'text' : f.type === 'number' ? 'numeric' : undefined}
                placeholder={f.placeholder}
                value={value}
                onChange={(e) => set(f.key, e.target.value)}
              />
            )}
            {f.key === 'priceInput' && value && parsePriceToNumber(value) != null && (
              <p className="mt-1 text-[11px] font-medium text-emerald-600">
                = {formatPrice(parsePriceToNumber(value))}
                {form.propertyFor === 'rent' ? ' /month' : ''}
              </p>
            )}
          </div>
        );
      })}

      {error && (
        <p className="sm:col-span-2 lg:col-span-3 rounded-lg bg-red-50 px-3 py-2 text-xs font-medium text-red-600">
          {error}
        </p>
      )}

      <div className="flex gap-2 sm:col-span-2 lg:col-span-3">
        <button type="submit" className="btn-primary flex-1">
          Save property
        </button>
        {onCancel && (
          <button type="button" onClick={onCancel} className="btn-ghost">
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}
