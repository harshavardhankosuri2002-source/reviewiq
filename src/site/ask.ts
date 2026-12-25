import { Product, Review } from '../types';
import { SAMPLE_PRODUCTS } from '../data/mockData';
import { findMentionedProduct, priceOf, searchScore } from '../utils/search';
import { buyableFirst, CATEGORY_TOPICS, TOPICS, TOPIC_KEYS, Topic, categoryLabel, positives, rank, reviewsAbout, reviewsOf, reviewsOn, isPublished, theCatch } from './evidence';

export interface Criteria {
  category?: string;
  topics: Topic[];
  /** True when the shopper didn't say what matters and VOX chose. */
  assumed: boolean;
  max?: number;
  brands: string[];
  notBrands: string[];
  productIds: string[];
  /** Laptops only: must have a dedicated graphics card. */
  gaming: boolean;
}

const CATEGORY_WORDS: [RegExp, string][] = [
  [/\b(laptops?|notebooks?|macbooks?|ultrabooks?)\b/, 'Laptops'],
  [/\b(tablets?|ipads?)\b/, 'Tablets'],
  [/\b(headphones?|earphones?|earbuds?|headsets?|airpods|buds)\b/, 'Headphones'],
  [/\b(smart ?watch(es)?|watch(es)?|wearables?)\b/, 'Wearables'],
  [/\b(smart ?phones?|phones?|mobiles?|iphones?)\b/, 'Smartphones'],
];

/** Extra everyday phrases that point at a topic, on top of the words reviews use. */
const ASK_WORDS: [RegExp, Topic[]][] = [
  [/flights?|plane|travel|commut|train|metro/, ['anc', 'comfort', 'battery', 'portable']],
  [/student|college|school|cheap|affordable|bang for/, ['value', 'battery']],
  [/\bcod(e|ing)\b|program|develop|video edit|design work|3d|heavy work/, ['performance', 'screen']],
  [/gam(e|es|ing)\b/, ['performance', 'screen']],
  [/\bruns?\b|running|marathon|gym|workout|trek|hik|swim/, ['battery', 'build']],
  [/pack light|light(er)?\b|small bag|carry|one[- ]hand/, ['portable']],
  [/sore|glasses|long hours|all day wear/, ['comfort']],
  [/meetings?|zoom calls?|office/, ['calls', 'anc']],
  [/movies?|netflix|stream|binge|draw|sketch/, ['screen', 'sound']],
  [/selfies?|vlog|instagram|reels|kids|baby/, ['camera']],
  [/tough|drop|last(s|ing)? (for )?years|durable/, ['build']],
  [/lasts?\b|runs out|dies/, ['battery']],
];

const BRANDS = [...new Set(SAMPLE_PRODUCTS.flatMap(p => p.brand.split(' / ')))];
const BRAND_ALIASES: Record<string, string> = { iphone: 'Apple', macbook: 'Apple', ipad: 'Apple', airpods: 'Apple', pixel: 'Google', galaxy: 'Samsung', surface: 'Microsoft' };

/** Reads "under 1 lakh", "below 30k", "under ₹50,000", "within 1.5L", "30k budget". */
export function parseBudget(text: string): number | undefined {
  const q = text.toLowerCase();
  const amount = '(?:rs\\.?|inr|₹)?\\s*(\\d[\\d,]*(?:\\.\\d+)?)\\s*(lakhs?|lacs?|l\\b|k\\b|thousand)?';
  const m =
    q.match(new RegExp(`(?:under|below|within|less than|cheaper than|upto|up to|max(?:imum)?(?: of)?|budget(?: of| is)?|around|<)\\s*${amount}`)) ||
    q.match(new RegExp(`${amount}\\s*(?:budget|max|or less)`));
  if (!m) return undefined;
  const n = parseFloat(m[1].replace(/,/g, ''));
  const unit = m[2] || '';
  const value = /^l/.test(unit) ? n * 100000 : /^(k|thousand)/.test(unit) ? n * 1000 : n;
  return value >= 1000 ? value : undefined;
}

function mentioned(q: string): Product[] {
  const parts = q.split(/\bvs\.?\b|\bversus\b|\bor\b|\band\b|\bbetter than\b|,|\bcompared? (?:to|with)\b/i);
  const found: Product[] = [];
  for (const raw of parts) {
    let hit = findMentionedProduct(SAMPLE_PRODUCTS, raw);
    if (!hit) {
      // "xm5", "bose qc ultra": accept a short name when it needs at least one model-like word
      const words = raw.toLowerCase().replace(/[^a-z0-9+ ]/g, ' ').split(/\s+/)
        .filter(w => w && !/^(is|the|a|an|how|good|compare|what|about|which|better|should|i|buy|get|for|does|has|have|my|on|it|of|battery|camera|sound|comfort|worth|best|price|under|below)$/.test(w));
      const modelLike = words.some(w => /\d/.test(w) && !/^\d{3,}$/.test(w) && !/^\d+(k|l)$/.test(w)) || words.some(w => /^(qc|ultra|fold|flip|max|open|zenbook|spectre|xps|fenix)$/.test(w));
      if (modelLike && words.length <= 5) {
        const best = SAMPLE_PRODUCTS.map(p => ({ p, s: searchScore(p, words.join(' ')) })).sort((a, b) => b.s - a.s)[0];
        if (best.s >= words.length * 4) hit = best.p;
      }
    }
    if (hit && !found.includes(hit)) found.push(hit);
  }
  return found.slice(0, 3);
}

/** Turns one or more things the shopper typed into criteria. Later messages refine earlier ones. */
export function understand(turns: string[]): Criteria {
  const c: Criteria = { topics: [], assumed: false, brands: [], notBrands: [], productIds: [], gaming: false };
  turns.forEach(turn => {
    const q = turn.toLowerCase();
    const products = mentioned(turn);
    const category = CATEGORY_WORDS.find(([re]) => re.test(q))?.[1];
    if (category && c.category && category !== c.category) Object.assign(c, { topics: [], brands: [], notBrands: [], productIds: [], max: undefined, gaming: false });
    if (products.length) {
      c.productIds = products.map(p => p.id);
      c.category = products[0].category;
      c.brands = [];
    } else if (category) {
      if (c.productIds.length) c.productIds = [];
      c.category = category;
    }
    if (/\bgam(e|es|er|ing)\b/.test(q)) c.gaming = true;
    const budget = parseBudget(q);
    if (budget) c.max = budget;
    else if (/\bcheaper\b|too (expensive|much|costly)/.test(q)) {
      const top = answer({ ...c, topics: c.topics }).ranked[0];
      if (top) c.max = priceOf(top) - 1;
    }
    if (budget || /\bcheaper\b/.test(q)) c.productIds = products.map(p => p.id);

    if (!products.length)
      BRANDS.forEach(b => {
        const names = [b.toLowerCase(), ...Object.keys(BRAND_ALIASES).filter(a => BRAND_ALIASES[a] === b)];
        const re = new RegExp(`\\b(?:${names.join('|')})s?\\b`);
        if (!re.test(q)) return;
        const not = new RegExp(`\\b(?:not|no|except|without|other than|hate|avoid|don'?t (?:want|like))\\s+(?:an?\\s+|any\\s+|the\\s+)?(?:${names.join('|')})`);
        if (not.test(q)) c.notBrands.push(b);
        else c.brands.push(b);
      });

    const allowed = c.category ? CATEGORY_TOPICS[c.category] : TOPIC_KEYS;
    const plain = q.replace(/\bsomething cheaper\b|\bcheaper\b|too (expensive|much|costly)/g, ' ').replace(/(under|below|within|upto|up to|budget of)\s*(rs\.?|₹)?\s*[\d,.]+\s*(lakhs?|k|l)?/g, ' ').replace(/₹/g, ' ');
    const said = [
      ...TOPIC_KEYS.filter(k => TOPICS[k].test.test(plain)),
      ...ASK_WORDS.filter(([re]) => re.test(plain)).flatMap(([, t]) => t),
    ].filter(t => allowed.includes(t));
    c.topics = [...new Set([...c.topics, ...said])].filter(t => allowed.includes(t)).slice(0, 5);
  });
  if (!c.topics.length && (c.category || c.productIds.length)) {
    c.assumed = true;
    const allowed = CATEGORY_TOPICS[c.category!];
    c.topics = c.productIds.length
      ? [...allowed].sort((a, b) => count(c.productIds, b) - count(c.productIds, a)).slice(0, 3)
      : allowed.slice(0, 2);
  }
  return c;
}

const count = (ids: string[], t: Topic) => ids.reduce((n, id) => n + reviewsAbout(id, t).length, 0);

export interface Answer {
  ranked: Product[];
  winner?: Product;
  /** Reviews of the winner on the chosen topics. */
  relevant: Review[];
  why: string;
  catch: string;
  tone: 'pick' | 'thin' | 'about' | 'none' | 'ask';
  gaps: string[];
  /** Products that fit but have no real reviews, so VOX won't recommend them. */
  unreviewed: number;
}

export const joinList = (xs: string[], word = 'and'): string =>
  xs.length < 2 ? xs.join('') : `${xs.slice(0, -1).join(', ')} ${word} ${xs[xs.length - 1]}`;

const hasGraphicsCard = (p: Product) => /\b(rtx|gtx|radeon rx)\b/i.test(Object.values(p.specsSummary).join(' '));

const SPEC: Partial<Record<Topic, string>> = {
  battery: 'battery', camera: 'camera', performance: 'chipset', screen: 'display', sound: 'driver', anc: 'anc', portable: 'weight', comfort: 'weight',
};

const lowest = (list: Review[]) => list.filter(r => r.sentiment !== 'positive').sort((a, b) => Number(b.sentiment === 'negative') - Number(a.sentiment === 'negative') || a.rating - b.rating)[0];

const inr = (n: number) => `₹${n.toLocaleString('en-IN')}`;
/** What a review says, attributed honestly: sample reviews are quoted, published ones are summarised by name. */
export const quote = (r: Review): string => {
  if (!r.takes) return `“${clip(r)}”`;
  const doubts = r.takes.filter(t => t.sentiment !== 'positive');
  return `${(doubts.length ? doubts : r.takes).map(t => t.text).join(' ')} (${r.publication})`;
};
/** Quotes are clipped from mid-sentence, so give them a capital (but leave iPadOS and iOS alone). */
const clip = (r: Review): string => {
  const q = r.highlightedPhrase || r.originalText;
  return /^[a-z]+\b/.test(q) && !/^i(OS|Pad|Phone)/.test(q) ? q[0].toUpperCase() + q.slice(1) : q;
};

export function answer(c: Criteria): Answer {
  if (!c.category && !c.productIds.length) return { ranked: [], relevant: [], why: '', catch: '', tone: 'ask', gaps: [], unreviewed: 0 };
  const pool = c.productIds.length
    ? SAMPLE_PRODUCTS.filter(p => c.productIds.includes(p.id))
    : SAMPLE_PRODUCTS.filter(
        p =>
          (!c.category || p.category === c.category) &&
          (!c.max || priceOf(p) <= c.max) &&
          (!c.gaming || p.category !== 'Laptops' || hasGraphicsCard(p)) &&
          (!c.brands.length || p.brand.split(' / ').some(b => c.brands.includes(b))) &&
          !p.brand.split(' / ').some(b => c.notBrands.includes(b))
      );
  // Nobody should spend money on reviews written for a demo. Those products answer only when asked for by name.
  const fit = c.productIds.length ? pool : pool.filter(p => isPublished(p.id));
  const unreviewed = pool.length - fit.length;
  const all = c.productIds.length ? rank(fit, c.topics) : buyableFirst(rank(fit, c.topics));
  const ranked = all.slice(0, 5);
  const winner = ranked[0];
  if (!winner) return { ranked, relevant: [], why: '', catch: '', tone: 'none', gaps: [], unreviewed };

  const relevant = reviewsOn(winner.id, c.topics);
  const pos = positives(relevant);
  const words = joinList(c.topics.map(t => TOPICS[t].inline), 'or');
  const spec = c.topics.map(t => SPEC[t] && winner.specsSummary[SPEC[t]!]).find(Boolean);
  const tally = c.topics
    .map(t => ({ t, rs: reviewsAbout(winner.id, t) }))
    .filter(x => x.rs.length)
    .map(x => `${positives(x.rs)} of ${x.rs.length} on ${TOPICS[x.t].inline}`);
  const why =
    relevant.length > 1 && tally.length > 1
      ? `Positive reviews: ${joinList(tally)}.`
      : relevant.length > 1
      ? `${pos} of ${relevant.length} reviews on ${words} ${pos === 1 ? 'is' : 'are'} positive.`
      : relevant.length === 1
      ? `The only review on ${words} is ${relevant[0].sentiment}.`
      : `None of its reviews mention ${words}.${spec ? ` The listed spec is ${spec}.` : ''}`;

  const doubt = lowest(relevant);
  const elsewhere = lowest(reviewsOf(winner.id));
  const catchLine = doubt
    ? quote(doubt)
    : elsewhere
    ? quote(elsewhere)
    : theCatch(winner) || 'No complaints in the reviews so far.';

  const gaps: string[] = [];
  ranked.slice(0, 3).forEach(p => {
    const missing = c.topics.filter(t => !reviewsAbout(p.id, t).length).map(t => TOPICS[t].inline);
    if (missing.length) gaps.push(`No one mentions ${joinList(missing, 'or')} for the ${p.name}.`);
  });
  if (c.max && !c.productIds.length && all.length < 3)
    gaps.push(`Only ${all.length} ${all.length === 1 ? 'product fits' : 'products fit'} under ${inr(c.max)}, so there’s little to compare.`);
  const used = ranked.flatMap(p => reviewsOn(p.id, c.topics));
  const seen = used.length;
  const real = used.filter(r => r.publication).length;
  const rests = [real && `${real} published ${real === 1 ? 'review' : 'reviews'}`, seen - real && `${seen - real} sample ${seen - real === 1 ? 'review' : 'reviews'} written for this demo`].filter(Boolean) as string[];
  if (unreviewed) gaps.push(`${unreviewed} other ${unreviewed === 1 ? 'product fits' : 'products fit'}, but I have no real reviews of ${unreviewed === 1 ? 'it' : 'them'}, so I left ${unreviewed === 1 ? 'it' : 'them'} out.`);
  if (seen === 0) gaps.push('No reviews cover this yet, so there’s nothing to count.');
  else gaps.push(`This rests on ${joinList(rests)}. Treat it as a ${c.productIds.length === 1 ? 'first impression' : 'shortlist'}, not a verdict.`);

  return {
    ranked, winner, relevant, why, catch: catchLine, gaps, unreviewed,
    tone: c.productIds.length === 1 ? 'about' : relevant.length < 2 ? 'thin' : 'pick',
  };
}

export function describe(c: Criteria): string {
  const what = c.category ? categoryLabel(c.category).toLowerCase() : 'products';
  const who = c.brands.length ? `${joinList(c.brands, 'or')} ` : '';
  const not = c.notBrands.length ? ` that aren’t ${joinList(c.notBrands, 'or')}` : '';
  return `${c.gaming && c.category === 'Laptops' ? 'gaming ' : ''}${who}${what}${not}${c.max ? ` under ${inr(c.max)}` : ''}`;
}

/** Follow-ups that would change the answer, never ones already applied. */
export function followUps(c: Criteria, a: Answer): string[] {
  const allowed = c.category ? CATEGORY_TOPICS[c.category] : [];
  const lines: Partial<Record<Topic, string>> = {
    comfort: 'I wear them for hours', portable: 'I need something light', battery: 'Battery matters most',
    camera: 'I take a lot of photos', value: 'Value for money matters', performance: 'I play games',
    calls: 'I’m on calls all day', build: 'It has to be tough', screen: 'I watch a lot of movies',
  };
  const out: string[] = [];
  if (!c.productIds.length && a.winner && answer({ ...c, max: priceOf(a.winner) - 1 }).winner) out.push('Something cheaper');
  allowed.filter(t => !c.topics.includes(t) && lines[t]).slice(0, 3).forEach(t => out.push(lines[t]!));
  return out;
}
