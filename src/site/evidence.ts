import { Product, Review, ReviewSentiment, Take } from '../types';
import { SAMPLE_PRODUCTS, SAMPLE_REVIEWS } from '../data/mockData';
import { NEWER } from '../data/newer';
import { APPLE_SELLS, AT_AMAZON, AT_FLIPKART, AT_MAKER, FLIPKART_NONE, FLIPKART_OUT, Quote } from '../data/prices';
import { priceOf } from '../utils/search';

export type Topic =
  | 'battery' | 'camera' | 'performance' | 'screen' | 'sound' | 'anc'
  | 'comfort' | 'calls' | 'portable' | 'build' | 'software' | 'value';

/** What a review has to say to count as "about" a topic. The same words are used to read questions. */
export const TOPICS: Record<Topic, { label: string; inline: string; test: RegExp }> = {
  battery: { label: 'Battery', inline: 'battery', test: /batter|charg(?!er\b)|\bmah\b|stamina|hours of (?:use|playback|real)|playback|all[- ]day/i },
  camera: { label: 'Camera', inline: 'the camera', test: /camera|photo|portrait|selfie|telephoto|zoom|lens|\bvideo capture|48mp|50mp|200mp/i },
  performance: { label: 'Speed', inline: 'speed', test: /perform|\bfast\b|speed|\blag\b|gaming|games?\b|chip|snapdragon|thermal|throttl|render|compil|smooth|stutter|multitask|\brtx\b|\bgpu\b|coding|editing/i },
  screen: { label: 'Screen', inline: 'the screen', test: /display|screen|oled|amoled|\bhz\b|\d+hz|\bnits\b|bezel|panel/i },
  sound: { label: 'Sound', inline: 'sound', test: /sound|audio|bass|treble|speaker|music|acoustic|distortion/i },
  anc: { label: 'Noise cancelling', inline: 'noise cancelling', test: /noise[- ]?cancel|\banc\b|drone|transparency|rumble|isolat/i },
  comfort: { label: 'Comfort', inline: 'comfort', test: /comfort|headband|ear ?cup|cushion|clamp|\bsore\b|headache|ergonomic|\bgrip\b|wrist|neck/i },
  calls: { label: 'Calls', inline: 'calls', test: /microphone|\bcalls?\b|voice clarity|\bmics?\b/i },
  portable: { label: 'Easy to carry', inline: 'being easy to carry', test: /\bweigh|\d ?kg\b|\d ?(?:g|grams)\b|\bfolds?\b|folding|foldable|compact|briefcase|\bbag\b|backpack|pocket|portab|lightweight|featherlight|\bthin\b|\bslim|bulky|heft|carry/i },
  build: { label: 'Build', inline: 'build', test: /build|titanium|alumin|durab|rugged|sturdy|water|scratch|hinge|glass|premium feel|sapphire|repair/i },
  software: { label: 'Software', inline: 'software', test: /software|\bios\b|ipados|android|windows|\bapps?\b|\bupdates?\b|oxygenos|hyperos|one ui|wear os|\bai\b|ecosystem/i },
  value: { label: 'Value', inline: 'value', test: /price|priced|value|expensive|cost|₹|worth|budget|money|premium price|investment/i },
};

export const TOPIC_KEYS = Object.keys(TOPICS) as Topic[];

export const CATEGORY_TOPICS: Record<string, Topic[]> = {
  Smartphones: ['battery', 'camera', 'screen', 'performance', 'portable', 'build', 'software', 'value'],
  Laptops: ['performance', 'battery', 'screen', 'portable', 'build', 'sound', 'value'],
  Tablets: ['screen', 'performance', 'battery', 'portable', 'software', 'sound', 'value'],
  Wearables: ['battery', 'comfort', 'build', 'screen', 'software', 'value'],
  Headphones: ['sound', 'anc', 'comfort', 'battery', 'calls', 'portable', 'value'],
};

export const CATEGORIES = ['Smartphones', 'Laptops', 'Wearables', 'Tablets', 'Headphones'] as const;
export const categoryLabel = (c: string): string => (c === 'Smartphones' ? 'Phones' : c);

const ORDER: Record<ReviewSentiment, number> = { positive: 0, mixed: 1, negative: 2 };
const byProduct = new Map<string, Review[]>();
SAMPLE_REVIEWS.forEach(r => byProduct.set(r.productId, [...(byProduct.get(r.productId) || []), r]));
byProduct.forEach(list => list.sort((a, b) => ORDER[a.sentiment] - ORDER[b.sentiment] || b.rating - a.rating));

const productById = new Map(SAMPLE_PRODUCTS.map(p => [p.id, p]));
export const getProduct = (id?: string): Product | undefined => (id ? productById.get(id) : undefined);

/** Positive first, then mixed, then negative, so rows of dots compare at a glance. */
export const reviewsOf = (productId: string): Review[] => byProduct.get(productId) || [];

const topicCache = new Map<string, Topic[]>();
export function topicsOf(r: Review): Topic[] {
  let t = topicCache.get(r.id);
  if (!t) {
    if (r.takes) t = [...new Set(r.takes.map(x => x.topic))];
    // Read the words, not the tags: many tags in the sample data don't match what the review says
    const text = `${r.title} ${r.originalText}`;
    t = t || TOPIC_KEYS.filter(k => TOPICS[k].test.test(text));
    topicCache.set(r.id, t);
  }
  return t;
}

/** One verdict from several: all good is good, all bad is bad, anything else is mixed. */
const blend = (takes: Take[]): ReviewSentiment =>
  takes.every(t => t.sentiment === 'positive') ? 'positive' : takes.every(t => t.sentiment === 'negative') ? 'negative' : 'mixed';

/**
 * Reviews that cover any of these topics, judged on those topics alone.
 * A published review that loves the battery and hates the camera is green under one and rust under the other.
 */
export const reviewsOn = (productId: string, topics: Topic[]): Review[] =>
  reviewsOf(productId)
    .filter(r => topics.some(t => topicsOf(r).includes(t)))
    .map(r => {
      if (!r.takes) return r;
      const takes = r.takes.filter(t => topics.includes(t.topic));
      return { ...r, takes, sentiment: blend(takes), originalText: takes.map(t => t.text).join(' ') };
    })
    .sort((a, b) => ORDER[a.sentiment] - ORDER[b.sentiment]);

export const reviewsAbout = (productId: string, topic: Topic): Review[] => reviewsOn(productId, [topic]);

/** Every review of these products comes from a named publication. */
export const isPublished = (productId: string): boolean => reviewsOf(productId).some(r => r.publication);

export const kindLabel = (productId: string): string =>
  reviewsOf(productId).length ? 'Published reviews' : '';

/** The topic published reviewers disagree on most, if two or more sit on opposite sides. */
export function splitOn(productId: string): { topic: Topic; for: Review; against: Review } | undefined {
  const p = getProduct(productId);
  if (!p || !isPublished(productId)) return undefined;
  return CATEGORY_TOPICS[p.category]
    .map(topic => {
      const rs = reviewsAbout(productId, topic);
      return { topic, for: rs.find(r => r.sentiment === 'positive')!, against: rs.find(r => r.sentiment === 'negative')!, n: Math.min(positives(rs), rs.filter(r => r.sentiment === 'negative').length), all: rs.length };
    })
    .filter(x => x.n > 0)
    .sort((a, b) => b.n - a.n || b.n / b.all - a.n / a.all || b.all - a.all)[0];
}

export const positives = (list: Review[]): number => list.filter(r => r.sentiment === 'positive').length;

/**
 * Share of positive reviews, pulled toward one half when there are few. A mixed review counts half.
 * One glowing review scores 67, not 100. No reviews scores 40, a little worse than an even split.
 */
export const score = (list: Review[]): number => {
  if (!list.length) return 0.4;
  const good = list.reduce((s, r) => s + (r.sentiment === 'positive' ? 1 : r.sentiment === 'mixed' ? 0.5 : 0), 0);
  return (good + 1) / (list.length + 2);
};

export const topicScore = (productId: string, topics: Topic[]): number =>
  topics.length
    ? topics.reduce((sum, t) => sum + score(reviewsAbout(productId, t)), 0) / topics.length
    : score(reviewsOf(productId));

export function rank(products: Product[], topics: Topic[]): Product[] {
  const n = (p: Product) => (topics.length ? reviewsOn(p.id, topics) : reviewsOf(p.id)).length;
  return [...products].sort(
    (a, b) => topicScore(b.id, topics) - topicScore(a.id, topics) || n(b) - n(a) || priceOf(a) - priceOf(b)
  );
}

/** The reviews of one topic as a single word, with a reviewer's point that explains it. */
export interface Verdict { word: 'Loved' | 'Good' | 'Mixed' | 'Weak'; say: string; from: Review }
export function verdict(productId: string, topic: Topic): Verdict | null {
  const rs = reviewsAbout(productId, topic);
  if (!rs.length) return null;
  const good = rs.reduce((n, r) => n + (r.sentiment === 'positive' ? 1 : r.sentiment === 'mixed' ? 0.5 : 0), 0) / rs.length;
  // "Loved" needs at least two reviewers, all of them happy
  const word = good === 1 && rs.length > 1 ? 'Loved' : good >= 0.7 ? 'Good' : good >= 0.45 ? 'Mixed' : 'Weak';
  const first = (...kinds: string[]) => kinds.map(k => rs.find(r => r.sentiment === k)).find(Boolean) || rs[0];
  const from = word === 'Weak' ? first('negative', 'mixed') : word === 'Mixed' ? first('mixed', 'negative') : first('positive', 'mixed');
  return { word, say: (from.takes?.find(t => t.topic === topic)?.text || from.originalText).replace(/\.$/, ''), from };
}

export const countLabel = (list: Review[]): string =>
  list.length === 0 ? 'No reviews yet' : `${positives(list)} of ${list.length} positive`;

export const sourceLabel = (s: string): string =>
  s === 'Consumer community' ? 'Community' : s === 'Retailer website' ? 'Retailer' : s;

/** For published reviews, the summary is counted from the reviews instead of written by hand. */
const byTopic = (p: Product) => CATEGORY_TOPICS[p.category].map(t => ({ t, rs: reviewsAbout(p.id, t) })).filter(x => x.rs.length);
export function lovedPoints(p: Product): string[] {
  if (!isPublished(p.id)) return [];
  return byTopic(p)
    .map(x => ({ ...x, n: positives(x.rs) }))
    .filter(x => x.n / x.rs.length > 0.5)
    .sort((a, b) => b.n - a.n || a.rs.length - b.rs.length)
    .slice(0, 3)
    .map(({ t, rs, n }) => `${TOPICS[t].label}, by ${rs.length === 1 ? rs[0].publication : n === rs.length ? `all ${n} who cover it` : `${n} of the ${rs.length} who cover it`}.`);
}
export function catchPoints(p: Product): string[] {
  if (!isPublished(p.id)) return [];
  return byTopic(p)
    .map(x => ({ ...x, bad: x.rs.filter(r => r.sentiment === 'negative').length, meh: x.rs.filter(r => r.sentiment === 'mixed').length }))
    .filter(x => x.bad + x.meh)
    .sort((a, b) => b.bad * 2 + b.meh - (a.bad * 2 + a.meh))
    .slice(0, 3)
    .map(({ t, rs }) => {
      const worst = rs[rs.length - 1];
return `${worst.originalText} (${worst.publication} on ${TOPICS[t].inline})`;
    });
}
export const loved = (p: Product): string => lovedPoints(p)[0] || (isPublished(p.id) ? 'Nothing most reviewers agree on.' : 'No real reviews yet.');
export const theCatch = (p: Product): string => catchPoints(p)[0] || (isPublished(p.id) ? 'No complaints in the reviews read so far.' : 'No real reviews yet.');

/** The successor, when VOX has it too. */
export const newerThan = (p: Product): Product | undefined => getProduct(NEWER[p.id]);

/** Hard to buy new, as far as VOX knows. */
export const gone = (p: Product): string => (p.stock === 'out' ? 'Out of stock on Flipkart' : p.stock === 'unlisted' ? 'Not on Flipkart' : '');
/** Things people can buy come first. The order is otherwise kept. */
export const buyableFirst = (list: Product[]): Product[] => [...list.filter(p => !gone(p)), ...list.filter(gone)];

/** Launch and dated prices are checked. The rest were typed in by hand, so they are called guides. */
export const priceNote = (p: Product): string => p.priceNote || 'Rough guide, not a live price';
const shopName = (p: Product) => encodeURIComponent(p.name.replace(/[()"]/g, ' ').replace(/\s+/g, ' ').trim());
const STORES: Record<string, [name: string, url: string]> = {
  Apple: ['Apple.com', 'https://www.apple.com/in/store'], Samsung: ['Samsung.com', 'https://www.samsung.com/in/'], OnePlus: ['OnePlus.in', 'https://www.oneplus.in/store'],
  Google: ['Google Store', 'https://store.google.com/in/'], Sony: ['Sony India', 'https://www.sony.co.in/'], Dell: ['Dell.com', 'https://www.dell.com/en-in'],
};
const MAKER_PAGE: Record<string, string> = {
  'iphone-18-pro': 'https://www.apple.com/in/shop/buy-iphone/iphone-18-pro', 'iphone-duo': 'https://www.apple.com/in/shop/buy-iphone/iphone-duo',
  'iphone-17': 'https://www.apple.com/in/shop/buy-iphone/iphone-17', 'iphone-16': 'https://www.apple.com/in/shop/buy-iphone/iphone-16',
  'macbook-neo': 'https://www.apple.com/in/shop/buy-mac/macbook-neo', 'macbook-air-13-m5': 'https://www.apple.com/in/shop/buy-mac/macbook-air',
  'ipad-air-11-m4': 'https://www.apple.com/in/shop/buy-ipad/ipad-air', 'apple-watch-se-3': 'https://www.apple.com/in/shop/buy-watch/apple-watch-se',
  'airpods-pro-3': 'https://www.apple.com/in/shop/buy-airpods/airpods-pro-3', 'galaxy-s26-ultra': 'https://www.samsung.com/in/smartphones/galaxy-s26-ultra/buy/',
  'pixel-10a': 'https://store.google.com/in/product/pixel_10a_specs', 'oneplus-nord-6': 'https://www.oneplus.in/oneplus-nord-6', 'oneplus-15r': 'https://www.oneplus.in/oneplus-15r',
  'sony-wh1000xm6': 'https://www.sony.co.in/headphones/products/wh-1000xm6',
};
export interface ShopCard { name: string; url?: string; price?: string; seen?: string; only?: string; more: number; best: boolean; tie: boolean; missing: string }
const rupees = (s: string) => Number(s.replace(/\D/g, ''));
/** The maker's own store, Amazon and Flipkart. VOX earns nothing from the links. */
export function shops(p: Product): ShopCard[] {
  const [maker, home] = STORES[p.brand] || [`${p.brand.split(' / ')[0]}’s own site`, p.officialUrl];
  const retired = p.brand === 'Apple' && !APPLE_SELLS.includes(p.id);
  const list: { name: string; url?: string; q?: Quote; missing: string; seen?: string }[] = [
    { name: maker, url: retired ? undefined : MAKER_PAGE[p.id] || home, q: AT_MAKER[p.id], missing: retired ? 'No longer sold here' : p.brand === 'Nothing' ? 'Sold through Flipkart' : 'Not checked yet' },
    { name: 'Amazon', url: `https://www.amazon.in/s?k=${shopName(p)}`, q: AT_AMAZON[p.id], missing: 'Not checked yet' },
    {
      name: 'Flipkart', url: `https://www.flipkart.com/search?q=${shopName(p)}`, q: AT_FLIPKART[p.id],
      missing: FLIPKART_OUT[p.id] ? 'Out of stock' : FLIPKART_NONE[p.id] ? 'Not listed' : 'Not checked yet', seen: FLIPKART_OUT[p.id] || FLIPKART_NONE[p.id],
    },
  ];
  const prices = list.flatMap(x => (x.q ? [rupees(x.q[0])] : []));
  const low = Math.min(...prices);
  const alone = prices.length > 1 && prices.filter(n => n === low).length === 1;
  return list.map(({ q, seen, ...x }) => ({
    ...x, price: q?.[0], seen: q?.[1] || seen, only: q?.[2],
    more: q ? rupees(q[0]) - low : 0, best: Boolean(q && alone && rupees(q[0]) === low), tie: Boolean(q && prices.length > 1 && !alone && rupees(q[0]) === low),
  }));
}

