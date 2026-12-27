/**
 * What the conversational assistant is allowed to know. It runs on the server (bundled into api/_evidence.js),
 * and the language model sees products only through these three lookups, so every claim comes from VOX's own data.
 */
import { Product } from '../types';
import { SAMPLE_PRODUCTS } from '../data/mockData';
import { findMentionedProduct, priceOf } from '../utils/search';
import { CATEGORY_TOPICS, TOPICS, TOPIC_KEYS, Topic, buyableFirst, gone, isPublished, newerThan, positives, priceNote, rank, reviewsAbout, reviewsOf, shops } from './evidence';
import { CHECKED } from '../data/prices';
import { FACTS } from '../data/facts';
import { WARRANTY } from '../data/warranty';

export { CATEGORIES, TOPIC_KEYS } from './evidence';
export const BRANDS = [...new Set(SAMPLE_PRODUCTS.flatMap(p => p.brand.split(' / ')))];
const strings = (x: unknown): string[] => (Array.isArray(x) ? x.filter((v): v is string => typeof v === 'string').slice(0, 8) : []);
const has = (list: string[], p: Product) => p.brand.split(' / ').some(b => list.some(x => x.toLowerCase() === b.toLowerCase()));
const price = (p: Product) => p.priceMSRP;

function facts(p: Product, only?: Topic[]) {
  const { size, colours, water, memory, storage, worksWith } = FACTS[p.id] || {};
  const specs = Object.fromEntries(Object.entries({ size, colours, water_rating: water, memory, storage, works_with: worksWith, ...p.specsSummary }).filter(([, v]) => v));
  const newer = newerThan(p);
  const base = { name: p.name, price: price(p), price_is: priceNote(p), ...(shops(p).some(x => x.price) ? { prices_by_shop: shops(p).map(x => x.price ? `${x.name} ${x.price}, seen ${x.seen}${x.only ? `, ${x.only}` : ''}` : `${x.name}: ${x.missing}`) } : {}), ...(gone(p) ? { availability: `${gone(p)} when checked on ${CHECKED}. Another shop may have it.` } : {}), released: p.releaseYear, ...(newer ? { newer_model_to_mention: `${newer.name}, ${newer.releaseYear}, ${price(newer)}` } : {}), specs };
  if (!isPublished(p.id)) return { ...base, reviews: 'VOX has no real reviews of this yet. Say so, and do not recommend it.' };
  const topics = (only?.length ? only : CATEGORY_TOPICS[p.category]).filter(t => CATEGORY_TOPICS[p.category].includes(t));
  const all = reviewsOf(p.id);
  return {
    ...base,
    ...(all.length < 3 ? { caution: 'Only a review or two, so say the evidence is thin.' } : {}),
    overall: `${positives(all)} of ${all.length} published reviews are positive`,
    topics: Object.fromEntries(
      topics.map(t => {
        const rs = reviewsAbout(p.id, t);
        return [TOPICS[t].label, rs.length ? { count: `${positives(rs)} of ${rs.length} positive`, said: rs.map(r => `${r.publication} (${r.sentiment}): ${r.originalText}`) } : 'No reviewer mentions it'];
      })
    ),
  };
}

export interface Lookup { result: unknown; ids: string[]; topics?: Topic[]; links?: { label: string; url: string }[] }

export function findProducts(a: Record<string, unknown>): Lookup {
  const topics = strings(a.topics).filter((t): t is Topic => TOPIC_KEYS.includes(t as Topic));
  const [brands, not] = [strings(a.brands), strings(a.not_brands)];
  const max = Number(a.max_price) || Infinity;
  const min = Number(a.min_price) || 0;
  const pool = SAMPLE_PRODUCTS.filter(
    p =>
      p.category === a.category && priceOf(p) <= max && priceOf(p) >= min &&
      (!brands.length || has(brands, p)) && !has(not, p) &&
      (!a.gaming || p.category !== 'Laptops' || /\b(rtx|gtx|radeon rx)\b/i.test(Object.values(p.specsSummary).join(' ')))
  );
  const real = pool.filter(p => isPublished(p.id));
  const top = buyableFirst(rank(real, topics)).slice(0, 4);
  // When the budget is the problem, know how far off it is
  const nearest = top.length ? [] : SAMPLE_PRODUCTS.filter(p => p.category === a.category && isPublished(p.id) && (!brands.length || has(brands, p)) && !has(not, p) && priceOf(p) > max)
    .sort((x, y) => priceOf(x) - priceOf(y)).slice(0, 1);
  return {
    ids: [...top, ...nearest].map(p => p.id),
    topics,
    result: {
      best_match_first: top.map(p => facts(p, topics)),
      fits: real.length,
      left_out_for_lack_of_real_reviews: pool.length - real.length,
      ...(top.length ? {} : { note: 'Nothing on VOX with real reviews fits. Say so plainly.' }),
      ...(nearest.length ? { cheapest_above_budget: facts(nearest[0], topics) } : {}),
    },
  };
}

const plain = (x: string) => x.toLowerCase().replace(/\+/g, ' plus ').replace(/[^a-z0-9]+/g, ' ').trim();
/** Every word asked for has to be in the product's name, so an iPhone 17 Pro is never answered with the iPhone 17. */
function lookup(asked: string): Product[] {
  const words = plain(asked).split(' ').filter(w => w && !/^(the|a|an|my|new|by|inch)$/.test(w));
  if (!words.length) return [];
  const hits = SAMPLE_PRODUCTS.filter(p => {
    const name = plain(`${p.brand} ${p.name}`);
    const tokens = name.split(' ');
    // "XM6" sits inside "WH-1000XM6", but a bare "7" must not match "17"
    return words.every(w => tokens.includes(w) || (w.length > 2 && /\d/.test(w) && name.replace(/ /g, '').includes(w)));
  });
  const exact = hits.filter(p => plain(p.name) === plain(asked) || plain(p.name.replace(/^\S+ /, '')) === plain(asked) || plain(p.name.replace(/\(.*?\)/g, '')) === plain(asked));
  if (exact.length) return exact.slice(0, 1);
  // "MacBook" could be any of them, so the shopper is asked
  if (!/\d/.test(asked)) return hits;
  // "Galaxy S24" means the S24, not the S24 Ultra
  const extra = (p: Product) => (plain(p.name).match(/\b(pro|max|ultra|plus|mini|fe|lite|air|classic|xl|open|fold|flip)\b/g) || []).filter(v => !words.includes(v)).length;
  const least = Math.min(...hits.map(extra));
  return hits.filter(p => extra(p) === least);
}

export function getProducts(a: Record<string, unknown>): Lookup {
  const found: Product[] = [];
  const notes: { asked: string; note: string }[] = [];
  strings(a.names).slice(0, 4).forEach(n => {
    const hits = lookup(n);
    if (hits.length === 1) return void (found.includes(hits[0]) || found.push(hits[0]));
    if (hits.length) return void notes.push({ asked: n, note: `Several fit. Ask which one: ${hits.slice(0, 5).map(p => p.name).join(', ')}` });
    const near = findMentionedProduct(SAMPLE_PRODUCTS, n);
    notes.push({ asked: n, note: `Not on VOX.${near ? ` The nearest is the ${near.name}, a different product.` : ''}` });
  });
  return { ids: [...found, ...SAMPLE_PRODUCTS.filter(p => notes.some(x => x.note.includes(p.name)))].map(p => p.id), result: { products: found.map(p => facts(p)), ...(notes.length ? { not_found: notes } : {}) } };
}

export function warrantyHelp(a: Record<string, unknown>): Lookup {
  const brand = BRANDS.find(b => b.toLowerCase() === String(a.brand || '').trim().toLowerCase());
  const w = brand && WARRANTY[brand];
  if (!w) return { ids: [], result: { note: 'VOX has no warranty page for this brand. Suggest the bill, the box, or the brand’s own support site.' } };
  return {
    ids: [],
    links: [{ label: w.checks ? `Check ${brand} warranty` : `${brand} support`, url: w.url }],
    result: { brand, needs: w.needs, note: `${w.checks ? 'The button under your reply opens the maker’s own warranty checker.' : 'The button under your reply opens the maker’s support page.'} VOX cannot look up anyone’s warranty itself and does not know how long this one lasts.` },
  };
}

/** Products named in a reply, longest name first so "iPhone 17 Pro" is not also read as "iPhone 17". */
export function productsIn(text: string): string[] {
  let left = text.toLowerCase();
  const hits: [number, string][] = [];
  SAMPLE_PRODUCTS.flatMap(p => [p.name, ...p.brand.split(' / ').filter(b => p.name.startsWith(`${b} `)).map(b => p.name.slice(b.length + 1))].map(n => [n.toLowerCase(), p.id]))
    .filter(([n]) => n.length > 5)
    .sort((a, b) => b[0].length - a[0].length)
    .forEach(([n, id]) => {
      for (let i = left.indexOf(n); i >= 0; i = left.indexOf(n, i + 1)) {
        if (/[a-z0-9]/.test(left[i - 1] || '') || /[a-z0-9+]/.test(left[i + n.length] || '')) continue;
        hits.push([i, id]);
        left = left.slice(0, i) + '#'.repeat(n.length) + left.slice(i + n.length);
      }
    });
  return [...new Set(hits.sort((a, b) => a[0] - b[0]).map(h => h[1]))];
}
