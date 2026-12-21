// WhatsApp paste parser: splits exported/copied chat text into messages and
// extracts structured property fields (price, BHK, area, location, type, ...).

const LOCALITIES = [
  // MMR / Maharashtra
  'Mira Bhayandar', 'Bhayandar East', 'Bhayandar West', 'Mira Road', 'Bhayandar',
  'Nalasopara East', 'Nalasopara West', 'Nalasopara', 'Vasai East', 'Vasai West', 'Vasai',
  'Virar East', 'Virar West', 'Virar', 'Dahisar East', 'Dahisar West', 'Dahisar',
  'Borivali West', 'Borivali East', 'Borivali', 'Kandivali West', 'Kandivali East', 'Kandivali',
  'Malad West', 'Malad East', 'Malad', 'Goregaon West', 'Goregaon East', 'Goregaon',
  'Oshiwara', 'Lokhandwala', 'Versova', 'Juhu', 'Andheri West', 'Andheri East', 'Andheri',
  'Powai', 'Vikhroli', 'Kanjurmarg', 'Bhandup West', 'Mulund West', 'Mulund East', 'Mulund',
  'Chembur', 'Kurla', 'Sion', 'Wadala', 'Dadar West', 'Dadar East', 'Dadar', 'Parel',
  'Worli', 'Prabhadevi', 'Mahim', 'Matunga', 'Sewri', 'Byculla', 'Haji Ali', 'Breach Candy',
  'Colaba', 'Churchgate', 'Marine Lines', 'Tardeo', 'Grant Road', 'Masjid Bandar',
  'Mankhurd', 'Govandi', 'Airoli', 'Vashi', 'Nerul', 'Kharghar', 'Panvel', 'CBD Belapur',
  'Thane West', 'Thane East', 'Ghodbunder Road', 'Thane', 'Kalyan', 'Dombivli', 'Bhiwandi',
  'Ambernath', 'Badlapur', 'Mumbai', 'Pune', 'Hinjewadi', 'Baner', 'Kharadi', 'Wakad',
  // Other Indian metros
  'Bengaluru', 'Bangalore', 'Whitefield', 'Indiranagar', 'Koramangala', 'HSR Layout',
  'Electronic City', 'Gurugram', 'Gurgaon', 'Greater Noida', 'Noida', 'Faridabad',
  'Ghaziabad', 'New Delhi', 'Dwarka', 'Rohini', 'Saket', 'Lajpat Nagar', 'Karol Bagh',
  'Delhi', 'Gachibowli', 'Madhapur', 'Kondapur', 'Hitech City', 'Hyderabad', 'Anna Nagar',
  'Adyar', 'Velachery', 'T. Nagar', 'Chennai', 'Salt Lake', 'New Town', 'Kolkata',
  'Ahmedabad', 'Jaipur', 'Lucknow', 'Indore', 'Chandigarh', 'Kochi', 'Coimbatore',
  'Panaji', 'Goa', 'Nagpur', 'Nashik', 'Surat', 'Vadodara', 'Bhubaneswar', 'Patna',
  'Ranchi', 'Guwahati', 'Dehradun', 'Mysuru', 'Mysore', 'Vizag', 'Visakhapatnam',
  'Vijayawada', 'Bhopal', 'Ludhiana', 'Amritsar', 'Varanasi', 'Agra',
  // International
  'Dubai', 'Sharjah', 'Abu Dhabi', 'Ajman', 'Doha', 'Riyadh',
];

const LOCALITIES_SORTED = [...new Set(LOCALITIES)].sort((a, b) => b.length - a.length);

const TYPE_RULES = [
  { re: /\b(?:plot|land parcel|agricultural land|gaj plot)\b/i, type: 'Plot' },
  { re: /\b(?:villa|bungalow|bunglow)\b/i, type: 'Villa' },
  { re: /\bpenthouse\b/i, type: 'Penthouse' },
  { re: /\bbuilder\s*floor\b/i, type: 'Builder Floor' },
  { re: /\b(?:apartment|flat|unit|bhk flat)\b/i, type: 'Flat' },
  { re: /\bindependent house\b|\bhouse\b|\btwin bungalow\b/i, type: 'House' },
  { re: /\b(?:shop|showroom|store front|retail shop|commercial shop)\b/i, type: 'Shop' },
  { re: /\b(?:office|co-?working|commercial space|coworking)\b/i, type: 'Office' },
  { re: /\b(?:warehouse|godown|industrial shed)\b/i, type: 'Warehouse' },
  { re: /\b(?:pg|paying guest|hostel|boys pg|girls pg)\b/i, type: 'PG' },
];

const AMENITY_RULES = [
  { re: /\bcovered parking\b|\bcar parking\b|\bparking\b/i, label: 'Parking' },
  { re: /\blift\b|\belevator\b/i, label: 'Lift' },
  { re: /\bgym\b|\bgymnasium\b/i, label: 'Gym' },
  { re: /\bswimming pool\b|\bpool\b/i, label: 'Swimming Pool' },
  { re: /\bclubhouse\b|\bclub house\b/i, label: 'Clubhouse' },
  { re: /\b24\s*x\s*7\s*security\b|\bsecurity\b|\bgated\b/i, label: '24x7 Security' },
  { re: /\bpower backup\b|\binverter\b/i, label: 'Power Backup' },
  { re: /\bgas pipeline\b|\bpiped gas\b/i, label: 'Gas Pipeline' },
  { re: /\bmodular kitchen\b/i, label: 'Modular Kitchen' },
  { re: /\bbalcony\b/i, label: 'Balcony' },
  { re: /\bgarden\b|\bgreen space\b/i, label: 'Garden' },
  { re: /\bkids play\b|\bplay area\b|\bchildren\b/i, label: 'Kids Play Area' },
  { re: /\btemple\b/i, label: 'Temple' },
  { re: /\bpet friendly\b|\bpets allowed\b/i, label: 'Pet Friendly' },
  { re: /\bev charg/i, label: 'EV Charging' },
  { re: /\bservant room\b|\bmaid room\b/i, label: 'Servant Room' },
  { re: /\bstor(e|age) room\b/i, label: 'Store Room' },
  { re: /\bclub\b/i, label: 'Clubhouse' },
  { re: /\bwater supply\b|\b24\s*7 water\b/i, label: '24x7 Water' },
  { re: /\bsecurity guard\b/i, label: '24x7 Security' },
  { re: /\bamenities\b/i, label: 'Amenities' },
];

const TAG_RULES = [
  { re: /\bready to move\b/i, label: 'Ready to Move' },
  { re: /\bunder construction\b/i, label: 'Under Construction' },
  { re: /\bnew launch\b|\bnew project\b/i, label: 'New Launch' },
  { re: /\bresale\b/i, label: 'Resale' },
  { re: /\bfamily\b/i, label: 'Family Preferred' },
  { re: /\bbachelors?\b/i, label: 'Bachelors OK' },
  { re: /\bvegetarian\b/i, label: 'Vegetarian' },
  { re: /\bnon[-\s]?veg\b/i, label: 'Non-Veg OK' },
  { re: /\bvastu\b/i, label: 'Vastu' },
  { re: /\bsea facing\b|\bocean facing\b/i, label: 'Sea Facing' },
  { re: /\bpark facing\b/i, label: 'Park Facing' },
  { re: /\bcorner\b/i, label: 'Corner Property' },
];

export const PROPERTY_TYPES = [
  'Flat', 'House', 'Villa', 'Plot', 'Shop', 'Office', 'Warehouse', 'PG', 'Penthouse', 'Builder Floor',
];

export const FURNISHING_OPTIONS = ['Unfurnished', 'Semi Furnished', 'Furnished', 'Fully Furnished'];

/* ------------------------------------------------------------------ */
/* Message splitting                                                   */
/* ------------------------------------------------------------------ */

function isHeaderLine(line) {
  // [21/12/26, 9:14 am] Name: ...
  if (/^\[\d{1,2}\/\d{1,2}\/\d{2,4},?\s*\d{1,2}:\d{2}(?::\d{2})?\s*[AaPp][Mm]\]\s*[^:]{1,60}:/.test(line)) return true;
  // 21/12/26, 9:14 am - Name: ...
  if (/^\d{1,2}\/\d{1,2}\/\d{2,4},?\s*\d{1,2}:\d{2}\s*[AaPp][Mm]\s*-\s*[^:]{1,60}:/.test(line)) return true;
  return false;
}

function headerParts(line) {
  const ts = line.match(/^\[?(\d{1,2}\/\d{1,2}\/\d{2,4},?\s*\d{1,2}:\d{2}(?::\d{2})?\s*[AaPp][Mm])\]?\s*-?\s*([^:]{1,60}):/);
  if (!ts) return { timestamp: null, sender: null };
  return { timestamp: ts[1], sender: ts[2].trim() };
}

function stripHeader(line) {
  return line.replace(/^\[?\d{1,2}\/\d{1,2}\/\d{2,4},?\s*\d{1,2}:\d{2}(?::\d{2})?\s*[AaPp][Mm]\]?\s*-?\s*[^:]{1,60}:\s*/, '');
}

/**
 * Split a paste into individual messages.
 * Supports: official WhatsApp export format, "date - Name:" format,
 * phone chat-copy blocks (Name / time / message), and blank-line paragraphs.
 */
export function splitMessages(text) {
  const clean = (text || '').replace(/\r\n/g, '\n').trim();
  if (!clean) return [];
  const lines = clean.split('\n');

  const hasExportHeaders = lines.some(isHeaderLine);
  if (hasExportHeaders) {
    const msgs = [];
    let cur = null;
    for (const line of lines) {
      if (isHeaderLine(line)) {
        if (cur) msgs.push(cur);
        const { timestamp, sender } = headerParts(line);
        cur = { timestamp, sender, body: [stripHeader(line)] };
      } else if (cur) {
        cur.body.push(line);
      } else {
        cur = { timestamp: null, sender: null, body: [line] };
      }
    }
    if (cur) msgs.push(cur);
    return msgs
      .map((m) => ({ ...m, raw: m.body.join('\n').trim() }))
      .filter((m) => m.raw);
  }

  // Phone copy blocks: "Name" line followed by a time-only line
  const timeOnly = /^\d{1,2}:\d{2}(?::\d{2})?\s*[AaPp][Mm]?$/;
  const blockStart = [];
  for (let i = 0; i < lines.length - 1; i++) {
    const nameLine = lines[i].trim();
    const timeLine = (lines[i + 1] || '').trim();
    if (
      nameLine &&
      nameLine.length <= 40 &&
      !/[:]/.test(nameLine) &&
      !/\d{4,}/.test(nameLine) &&
      timeOnly.test(timeLine)
    ) {
      blockStart.push(i);
    }
  }
  if (blockStart.length > 0) {
    const msgs = [];
    for (let b = 0; b < blockStart.length; b++) {
      const start = blockStart[b];
      const end = b + 1 < blockStart.length ? blockStart[b + 1] : lines.length;
      const sender = lines[start].trim();
      const body = lines.slice(start + 2, end).join('\n').trim();
      if (body) msgs.push({ sender, timestamp: lines[start + 1].trim(), raw: body });
    }
    return msgs;
  }

  // Paragraph split
  const paras = clean.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);
  if (paras.length > 1) return paras.map((raw) => ({ sender: null, timestamp: null, raw }));

  return [{ sender: null, timestamp: null, raw: clean }];
}

/* ------------------------------------------------------------------ */
/* Field extraction                                                    */
/* ------------------------------------------------------------------ */

export function parsePriceToNumber(input) {
  if (input == null) return null;
  if (typeof input === 'number') return Number.isFinite(input) ? input : null;
  const s = String(input).trim();
  if (!s) return null;
  const m = s.match(/([\d][\d,]*(?:\.\d+)?)\s*(crore|crores|cr|lakhs?|lac|lacs?|l|k|thousand)?/i);
  if (!m) return null;
  let n = parseFloat(m[1].replace(/,/g, ''));
  if (!Number.isFinite(n)) return null;
  const unit = (m[2] || '').toLowerCase();
  if (unit.startsWith('c')) n *= 1e7;
  else if (unit.startsWith('l')) n *= 1e5;
  else if (unit === 'k' || unit.startsWith('th')) n *= 1e3;
  return Math.round(n);
}

function extractPrice(text) {
  // Rent per month: "45000 pm", "22,000 per month", "₹45,000/month", "rent 22000"
  let m = text.match(
    /(?:₹|rs\.?|inr)?\s*([\d][\d,]*(?:\.\d+)?)\s*(?:\/\s*(?:mo|month)|per\s+month|\/month|monthly|pm)\b/i
  );
  if (m) {
    const n = parsePriceToNumber(m[1]);
    if (n && n >= 500) return { amount: n, propertyFor: 'rent' };
  }
  m = text.match(/\brent(?:\s+is|\s+of)?\s*(?:₹|rs\.?|inr)?\s*([\d][\d,]*(?:\.\d+)?)\s*(k|thousand)?\b/i);
  if (m) {
    const n = parsePriceToNumber(m[1] + (m[2] ? ' ' + m[2] : ''));
    if (n && n >= 500) return { amount: n, propertyFor: 'rent' };
  }
  // Sale price with currency: ₹2.85 Cr / Rs 85 lakh / INR 1,20,00,000
  m = text.match(
    /(?:₹|rs\.?|inr)\s*([\d][\d,]*(?:\.\d+)?)\s*(crore|crores|cr|lakhs?|lac|lacs?|l|k)?/i
  );
  if (m) {
    const n = parsePriceToNumber(m[1] + (m[2] ? ' ' + m[2] : ''));
    if (n && n >= 1000) return { amount: n, propertyFor: 'sale' };
  }
  // Bare number with unit: "85 lakhs", "1.2 Cr", "2.85 crore"
  m = text.match(
    /(?:^|[^\d.])([\d][\d,]*(?:\.\d+)?)\s*(crore|crores|cr|lakhs?|lac|lacs?|l)\b/i
  );
  if (m) {
    const n = parsePriceToNumber(m[1] + ' ' + m[2]);
    if (n && n >= 10000) return { amount: n, propertyFor: /rent|lease/i.test(text) ? 'rent' : 'sale' };
  }
  // Labeled: "Price: 9500000"
  m = text.match(/\b(?:price|asking|amount|cost)\s*[:\-]?\s*(?:₹|rs\.?)?\s*([\d][\d,]{4,})/i);
  if (m) {
    const n = parsePriceToNumber(m[1]);
    if (n && n >= 10000) return { amount: n, propertyFor: 'sale' };
  }
  // Rent keyword without per-month marker
  m = text.match(/\b(?:rent|rental|lease)\b[^₹\d]{0,20}(?:₹|rs\.?)?\s*([\d][\d,]{3,})/i);
  if (m) {
    const n = parsePriceToNumber(m[1]);
    if (n && n >= 3000) return { amount: n, propertyFor: 'rent' };
  }
  return { amount: null, propertyFor: /for\s+rent|to\s+rent|rent\b/i.test(text) ? 'rent' : 'sale' };
}

function findLocation(text) {
  // Labelled: "Location: Andheri West" / "area: ..." (skip numeric sqft values)
  let m = text.match(/\b(?:location|locality|place|area)\s*[:\-]\s*([^\n,|]{3,60})/i);
  if (m) {
    const v = m[1].trim();
    if (!/^\d/.test(v) && !/sq/i.test(v)) return cleanPlace(v);
  }
  // Known locality (earliest occurrence, longest at same position)
  const lower = text.toLowerCase();
  let best = null;
  for (const loc of LOCALITIES_SORTED) {
    const idx = lower.indexOf(loc.toLowerCase());
    if (idx === -1) continue;
    const before = idx === 0 ? ' ' : lower[idx - 1];
    const after = idx + loc.length >= lower.length ? ' ' : lower[idx + loc.length];
    if (/[a-z]/.test(before) || /[a-z]/.test(after)) continue;
    if (!best || idx < best.idx || (idx === best.idx && loc.length > best.loc.length)) {
      best = { idx, loc };
    }
    if (best && best.idx === 0) break;
  }
  if (best) return best.loc;
  // "in / at / near <Place>"
  m = text.match(
    /\b(?:in|at|near|behind|opposite)\s+([A-Za-z][A-Za-z\s'&.-]{2,48}?)(?=[,.;\n]|\s+(?:available|for|by|with|ready|facing|floor|possession|is|on|and|rent|sale)\b|$)/i
  );
  if (m) {
    const v = cleanPlace(m[1]);
    if (v.length >= 3 && !/^\d/.test(v)) return v;
  }
  return '';
}

function cleanPlace(v) {
  let s = v.trim().replace(/\s+/g, ' ').replace(/[.\-|]+$/, '').trim();
  s = s.replace(/\b(?:rent|sale|available|furnished|bhk)\b.*$/i, '').trim();
  if (s.length > 45) s = s.slice(0, 45).trim();
  return s;
}

function extractType(text) {
  for (const rule of TYPE_RULES) if (rule.re.test(text)) return rule.type;
  return '';
}

function extractBhk(text) {
  let m = text.match(/\b(\d+)\s*(?:bhk|b\.h\.k|bed\s*rooms?|br)\b/i);
  if (m) return parseInt(m[1], 10);
  m = text.match(/\b(\d+)\s*r\s*\.?\s*k\b/i);
  if (m) return parseInt(m[1], 10);
  if (/\bstudio\b/i.test(text)) return 0;
  return null;
}

function extractArea(text) {
  let m = text.match(
    /\b([\d][\d,]*(?:\.\d+)?)\s*(?:sq\.?\s*(?:ft|feet)|square\s*feet|sqft|sq\.?\s*ft)\b/i
  );
  if (m) return { area: parsePriceToNumber(m[1]), areaUnit: 'sqft' };
  m = text.match(/\b([\d][\d,]*(?:\.\d+)?)\s*(?:sq\.?\s*(?:yd|yard)|square\s*yards?|gaj)\b/i);
  if (m) return { area: parsePriceToNumber(m[1]), areaUnit: /gaj/i.test(m[0]) ? 'gaj' : 'sq yd' };
  return { area: null, areaUnit: 'sqft' };
}

function extractFurnishing(text) {
  if (/fully\s*furnished/i.test(text)) return 'Fully Furnished';
  if (/semi[\s-]?furnished/i.test(text)) return 'Semi Furnished';
  if (/unfurnished/i.test(text)) return 'Unfurnished';
  if (/\bfurnished\b/i.test(text)) return 'Furnished';
  return '';
}

function extractFloor(text) {
  if (/\bground floor\b/i.test(text)) return 'Ground';
  const m = text.match(/\b(\d{1,2})(?:st|nd|rd|th)?\s*(?:floor|floors)\b/i);
  if (m) {
    const n = parseInt(m[1], 10);
    const suffix = n === 1 ? 'st' : n === 2 ? 'nd' : n === 3 ? 'rd' : 'th';
    return `${n}${suffix} Floor`;
  }
  return '';
}

function extractAge(text) {
  const m = text.match(/\b(\d{1,2})\s*(?:years?|yrs?)\s*(?:old|age)\b/i);
  if (m) return `${m[1]} Years Old`;
  return '';
}

function extractFacing(text) {
  const m = text.match(
    /\b(east|west|north|south)(?:\s*-\s*(?:east|west|north|south))?\s*facing\b/i
  );
  if (!m) return '';
  return m[0]
    .toLowerCase()
    .replace(/\b\w/g, (c) => c.toUpperCase())
    .replace(/\s*-\s*/g, '-');
}

function extractPhone(text) {
  let m = text.match(/(?:\+|00)?91[\s-]?([6-9]\d{9})\b/);
  if (m) return `+91${m[1]}`;
  m = text.match(/\b([6-9]\d{9})\b/);
  if (m) return `+91${m[1]}`;
  m = text.match(/(?:\+|00)(\d{10,14})\b/);
  if (m) return `+${m[1]}`;
  return '';
}

function extractAmenities(text) {
  const seen = new Set();
  const out = [];
  for (const rule of AMENITY_RULES) {
    if (rule.re.test(text) && !seen.has(rule.label)) {
      seen.add(rule.label);
      out.push(rule.label);
    }
  }
  return out;
}

function extractTags(text) {
  const out = [];
  for (const rule of TAG_RULES) if (rule.re.test(text)) out.push(rule.label);
  return out;
}

function extractStatus(tags) {
  if (tags.includes('Ready to Move')) return 'Ready to Move';
  if (tags.includes('Under Construction')) return 'Under Construction';
  if (tags.includes('New Launch')) return 'New Launch';
  if (tags.includes('Resale')) return 'Resale';
  return '';
}

function buildTitle(fields, raw) {
  const lines = raw
    .split('\n')
    .map((l) => l.replace(/^[\u2022\u25CF\-\*\s]+/, '').trim())
    .filter(
      (l) =>
        l &&
        l.length <= 90 &&
        !/^\[?\d{1,2}\/\d{1,2}/.test(l) &&
        !/^(?:location|price|rent|contact|call)\s*[:\-]/i.test(l)
    );
  const signalRe =
    /\b(bhk|flat|house|villa|plot|shop|office|warehouse|apartment|rent|sale|pg|land|floor|penthouse|showroom|studio)\b/i;
  const priceRe = /₹|rs\.?\s*\d|\d+\s*(?:cr\b|lakh)/i;
  // Prefer the first line that actually describes the property, skipping
  // chatter lines like "New listing 🏠" or price rows.
  let pick = lines.find((l) => signalRe.test(l) && !priceRe.test(l));
  if (!pick) pick = lines.find((l) => l.split(/\s+/).length >= 4 && !priceRe.test(l));
  if (pick && pick.split(/\s+/).length <= 14) return pick.replace(/[.!]+$/, '');
  const bits = [];
  if (fields.bhk != null) bits.push(fields.bhk === 0 ? 'Studio' : `${fields.bhk} BHK`);
  if (fields.type) bits.push(fields.type);
  bits.push(fields.propertyFor === 'rent' ? 'for Rent' : 'for Sale');
  if (fields.location) bits.push(`in ${fields.location}`);
  return bits.join(' ');
}

/** Parse one message body into a property-like object (partial). */
export function parseMessage(msg) {
  const raw = (typeof msg === 'string' ? msg : msg?.raw) || '';
  const sender = (typeof msg === 'object' && msg?.sender) || '';
  if (!raw.trim()) return null;

  const { amount, propertyFor } = extractPrice(raw);
  const { area, areaUnit } = extractArea(raw);
  const bhk = extractBhk(raw);
  const type = extractType(raw);
  const location = findLocation(raw);
  const furnishing = extractFurnishing(raw);
  const floor = extractFloor(raw);
  const age = extractAge(raw);
  const facing = extractFacing(raw);
  const phone = extractPhone(raw);
  const amenities = extractAmenities(raw);
  const tags = extractTags(raw);

  const fields = {
    title: '',
    propertyFor,
    price: amount,
    location,
    type,
    bhk,
    area,
    areaUnit,
    furnishing,
    floor,
    age,
    facing,
    status: extractStatus(tags),
    tags,
    amenities,
    contactPhone: phone,
    contactName: sender || '',
    description: raw.replace(/\n{3,}/g, '\n\n').trim(),
    image: '',
    source: raw,
  };
  fields.title = buildTitle(fields, raw);
  return fields;
}

/** Parse an entire WhatsApp paste into an array of parsed property drafts. */
export function parseWhatsAppPaste(text) {
  return splitMessages(text)
    .map((m) => parseMessage(m))
    .filter(Boolean);
}
