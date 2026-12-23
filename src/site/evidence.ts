import { Product, Review, ReviewSentiment } from '../types';
import { SAMPLE_PRODUCTS, SAMPLE_REVIEWS } from '../data/mockData';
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
    // Read the words, not the tags: many tags in the sample data don't match what the review says
    const text = `${r.title} ${r.originalText}`;
    t = TOPIC_KEYS.filter(k => TOPICS[k].test.test(text));
    topicCache.set(r.id, t);
  }
  return t;
}

export const reviewsAbout = (productId: string, topic: Topic): Review[] =>
  reviewsOf(productId).filter(r => topicsOf(r).includes(topic));

export const positives = (list: Review[]): number => list.filter(r => r.sentiment === 'positive').length;

/**
 * Share of positive reviews, pulled toward one half when there are few.
 * One glowing review scores 67, not 100. No reviews scores 40, a little worse than an even split.
 */
export const score = (list: Review[]): number =>
  list.length ? (positives(list) + 1) / (list.length + 2) : 0.4;

export const topicScore = (productId: string, topics: Topic[]): number =>
  topics.length
    ? topics.reduce((sum, t) => sum + score(reviewsAbout(productId, t)), 0) / topics.length
    : score(reviewsOf(productId));

export function rank(products: Product[], topics: Topic[]): Product[] {
  const n = (p: Product) => reviewsOf(p.id).filter(r => !topics.length || topics.some(t => topicsOf(r).includes(t))).length;
  return [...products].sort(
    (a, b) => topicScore(b.id, topics) - topicScore(a.id, topics) || n(b) - n(a) || priceOf(a) - priceOf(b)
  );
}

export const countLabel = (list: Review[]): string =>
  list.length === 0 ? 'No reviews yet' : `${positives(list)} of ${list.length} positive`;

export const sourceLabel = (s: string): string =>
  s === 'Consumer community' ? 'Community' : s === 'Retailer website' ? 'Retailer' : s;

export const loved = (p: Product): string => p.aiSummary.appreciatedFeatures.points[0] || '';
export const theCatch = (p: Product): string => p.aiSummary.commonComplaints.points[0] || '';

/** Products to weigh this one against: same category, closest in price. */
export const similarTo = (p: Product, n = 3): Product[] =>
  SAMPLE_PRODUCTS.filter(x => x.category === p.category && x.id !== p.id)
    .sort((a, b) => Math.abs(priceOf(a) - priceOf(p)) - Math.abs(priceOf(b) - priceOf(p)))
    .slice(0, n);
