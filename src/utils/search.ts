import { Product } from '../types';

export const priceOf = (p: Product): number =>
  parseInt(p.priceMSRP.replace(/[^0-9]/g, ''), 10) || 0;

const ALIASES: Record<string, string> = {
  qc: 'quietcomfort',
  xm6: '1000xm6',
  xm5: '1000xm5',
  xm4: '1000xm4',
  mbp: 'macbook pro',
  phones: 'smartphones',
  phone: 'smartphones',
  watch: 'watch',
  watches: 'wearables',
  smartwatch: 'wearables',
  smartwatches: 'wearables',
  earbuds: 'earbuds',
};

const normalise = (s: string): string =>
  s
    .toLowerCase()
    .replace(/(\d)\s*(gb|tb|mah|hz)\b/g, '$1$2')
    .replace(/[^a-z0-9+.]+/g, ' ')
    .trim();

const haystackCache = new Map<string, { name: string; all: string }>();

function haystack(p: Product) {
  let h = haystackCache.get(p.id);
  if (!h) {
    const name = normalise(`${p.brand} ${p.name}`);
    h = {
      name,
      all: `${name} ${normalise(
        [p.category, p.quickVerdict, ...Object.values(p.specsSummary)].filter(Boolean).join(' ')
      )}`,
    };
    haystackCache.set(p.id, h);
  }
  return h;
}

/** 0 = no match. Higher is better. Every word must match, in any order. */
export function searchScore(p: Product, query: string): number {
  const q = normalise(query);
  if (!q) return 1;
  const h = haystack(p);
  const compactName = h.name.replace(/ /g, '');
  let score = 0;
  for (const raw of q.split(' ')) {
    // "phone" is also part of real names (Nothing Phone), so try the word as typed first
    const options = ALIASES[raw] ? [raw, ALIASES[raw]] : [raw];
    if (options.some(o => ` ${h.name} `.includes(` ${o} `))) score += 6;
    else if (options.some(o => compactName.includes(o.replace(/ /g, '')))) score += 4;
    else if (!/^\d{1,2}$/.test(raw) && options.some(o => h.all.includes(o))) score += 1;
    else return 0;
  }
  if (h.name.includes(q)) score += 5;
  // Prefer the closest name: "Galaxy S24" should list the S24 before the S24 Ultra
  return score + 1 / h.name.length;
}

/** Finds the one product a sentence names, if it clearly names one. */
export function findMentionedProduct(products: Product[], sentence: string): Product | undefined {
  const s = ` ${normalise(sentence)} `;
  const owners = new Map<string, Product[]>();
  for (const p of products) {
    const brand = new RegExp(`^${normalise(p.brand).split(' ')[0]} `);
    const names = [normalise(p.name), normalise(p.name.replace(/\(.*?\)/g, ''))];
    for (const n of new Set([...names, ...names.map(x => x.replace(brand, ''))])) {
      owners.set(n, [...(owners.get(n) || []), p]);
    }
  }
  let best: Product | undefined;
  let bestLength = 0;
  owners.forEach((list, candidate) => {
    // "Phone" or "Nothing Phone" fits several products, so it names none of them
    if (list.length === 1 && candidate.length >= 5 && candidate.length > bestLength && s.includes(` ${candidate} `)) {
      best = list[0];
      bestLength = candidate.length;
    }
  });
  return best;
}
