import { gunzipSync } from 'node:zlib';
import { parseWhatsAppPaste, splitMessages, parsePriceToNumber } from '../lib/parse.js';
import {
  encodeProperty,
  decodeProperty,
  formatPrice,
  detailsText,
  toSharePayload,
  buildCatalogue,
  encodeCatalogue,
  catalogueWhatsAppMessage,
} from '../lib/property.js';
import { SAMPLE_PASTE, demoProperties } from '../lib/demo.js';

let failures = 0;
function check(name, actual, expected) {
  const a = JSON.stringify(actual);
  const e = JSON.stringify(expected);
  if (a === e) {
    console.log(`✓ ${name}`);
  } else {
    failures++;
    console.log(`✗ ${name}\n    expected: ${e}\n    actual:   ${a}`);
  }
}

// --- price parsing ---
check('price cr', parsePriceToNumber('2.85 Cr'), 28500000);
check('price lakh', parsePriceToNumber('85 lakhs'), 8500000);
check('price plain', parsePriceToNumber('45000'), 45000);
check('price indian commas', parsePriceToNumber('1,20,00,000'), 12000000);

// --- message splitting ---
const msgs = splitMessages(SAMPLE_PASTE);
check('split into 3 messages', msgs.length, 3);
check('first sender', msgs[0].sender, 'Rahul');
check('second sender', msgs[2].sender, 'Sunil');

// --- full paste parse ---
const parsed = parseWhatsAppPaste(SAMPLE_PASTE);
check('parsed count', parsed.length, 3);

const [a, b, c] = parsed;
check('A title', a.title, '2 BHK flat in Andheri West');
check('A price', a.price, 28500000);
check('A for', a.propertyFor, 'sale');
check('A bhk', a.bhk, 2);
check('A area', a.area, 1050);
check('A type', a.type, 'Flat');
check('A furnishing', a.furnishing, 'Semi Furnished');
check('A floor', a.floor, '7th Floor');
check('A location', a.location, 'Andheri West');
check('A phone', a.contactPhone, '+919820012345');
check('A status', a.status, 'Ready to Move');
check('A amenities has Lift', a.amenities.includes('Lift'), true);
check('A tags family', a.tags.includes('Family Preferred'), true);

check('B price rent', b.price, 22000);
check('B for', b.propertyFor, 'rent');
check('B bhk', b.bhk, 1);
check('B location', b.location, 'Mira Road');
check('B furnishing', b.furnishing, 'Fully Furnished');
check('B facing', b.facing, 'East Facing');
check('B phone', b.contactPhone, '+919867554433');

check('C price', c.price, 16500000);
check('C bhk', c.bhk, 3);
check('C type', c.type, 'Villa');
check('C location', c.location, 'Vasai East');
check('C age', c.age, '2 Years Old');

// --- single plain message ---
const single = parseWhatsAppPaste(
  'Corner showroom for sale in Bhayandar West\n320 sqft, ground floor, main road\n₹95 L, opposite bus stop, ready to move\nEnquire 9769887766'
);
check('single parsed', single.length, 1);
check('single price', single[0].price, 9500000);
check('single type', single[0].type, 'Shop');
check('single location', single[0].location, 'Bhayandar West');
check('single area', single[0].area, 320);

// --- share roundtrip ---
const demo = demoProperties()[0];
const enc = encodeProperty(demo);
check('encoded is url-safe', /^[A-Za-z0-9_-]+$/.test(enc), true);
const dec = decodeProperty(enc);
check('roundtrip title', dec.title, demo.title);
check('roundtrip price', dec.price, demo.price);
check('roundtrip amenities', dec.amenities, demo.amenities);
check('roundtrip under 2000 chars', enc.length < 1400, true);
check('bad decode null', decodeProperty('!!!not-base64!!!'), null);

// --- formatting ---
check('format cr', formatPrice(28500000), '₹2.85 Cr');
check('format lakh', formatPrice(9500000), '₹95 L');
check('format rent', formatPrice(22000), '₹22,000');

const text = detailsText(demo, 'https://example.com/p/x');
check('details has title', text.includes(demo.title), true);
check('details has price', text.includes('₹2.85 Cr'), true);
check('details has link', text.includes('https://example.com/p/x'), true);
check('payload has no id', 'id' in toSharePayload(demo), false);

// --- catalogue roundtrip (gzip + base64url) ---
const settings = { agencyName: 'PropDesk', agentName: 'Rajesh Sharma', agentPhone: '+919820012345' };
const cat = buildCatalogue(demoProperties(), settings);
check('catalogue has all listings', cat.properties.length, demoProperties().length);
check('catalogue carries agent', cat.agentPhone, '+919820012345');
check('catalogue payload strips ids', 'id' in cat.properties[0], false);
const cEnc = await encodeCatalogue(cat);
check('catalogue url-safe', /^[A-Za-z0-9_-]+$/.test(cEnc), true);
const cBuf = Buffer.from(cEnc.replace(/-/g, '+').replace(/_/g, '/'), 'base64');
check('catalogue is gzipped', cBuf[0] === 0x1f && cBuf[1] === 0x8b, true);
const cBack = JSON.parse(gunzipSync(cBuf).toString('utf8'));
check('catalogue roundtrip count', cBack.properties.length, demoProperties().length);
check('catalogue roundtrip title', cBack.properties[0].title, demoProperties()[0].title);
check('catalogue roundtrip agency', cBack.agency, 'PropDesk');
const fatCat = buildCatalogue(
  [{ ...demo, description: 'x'.repeat(600), amenities: Array(12).fill('Amenity'), tags: ['t1', 't2', 't3', 't4', 't5', 't6'] }],
  {}
);
check('catalogue caps description', fatCat.properties[0].description.length <= 301, true);
check('catalogue caps amenities', fatCat.properties[0].amenities.length, 8);
check('catalogue caps tags', fatCat.properties[0].tags.length, 4);
check('catalogue drops createdAt', 'createdAt' in fatCat.properties[0], false);
const cMsg = catalogueWhatsAppMessage(cBack, 'https://example.com/c/xyz');
check('catalogue msg has link', cMsg.includes('https://example.com/c/xyz'), true);
check('catalogue msg has greeting', cMsg.includes('Hi Rajesh Sharma'), true);
check('catalogue msg lists properties', cMsg.includes(demoProperties()[1].title), true);

console.log(failures === 0 ? '\nALL TESTS PASSED' : `\n${failures} FAILURES`);
process.exit(failures === 0 ? 0 : 1);
