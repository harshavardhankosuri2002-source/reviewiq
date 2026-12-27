import { makerOf, tipsFor } from '../src/data/tips';
import { VIDEOS } from '../src/data/videos';
import { DRIFT, NEW_IN, SPOTLIGHT } from '../src/data/spotlight';
import { IN_STOCK, NOT_LISTED, SOLD_OUT } from '../src/data/prices';
import { NEWER } from '../src/data/newer';
import assert from 'node:assert';
import { answer, parseBudget, understand } from '../src/site/ask';
import { CATEGORY_TOPICS, reviewsAbout, reviewsOf, splitOn, topicsOf } from '../src/site/evidence';
import { SAMPLE_PRODUCTS, SAMPLE_REVIEWS } from '../src/data/mockData';
import { priceOf } from '../src/utils/search';

const ask = (...turns: string[]) => {
  const c = understand(turns);
  return { c, a: answer(c) };
};
const tests: Record<string, () => void> = {
  'reads Indian budgets': () => {
    assert.equal(parseBudget('under 1 lakh'), 100000);
    assert.equal(parseBudget('below 30k'), 30000);
    assert.equal(parseBudget('under ₹50,000'), 50000);
    assert.equal(parseBudget('within 1.5L'), 150000);
    assert.equal(parseBudget('40k budget'), 40000);
    assert.equal(parseBudget('something nice'), undefined);
  },
  'keeps to category and budget': () => {
    const { a } = ask('best laptop under 1 lakh for a student');
    assert(a.ranked.length > 0);
    a.ranked.forEach(p => assert(p.category === 'Laptops' && priceOf(p) <= 100000, p.name));
  },
  'recommends only products with real reviews': () => {
    ['laptop', 'phone under 30k', 'headphones for long flights', 'watch', 'tablet for films'].forEach(q =>
      ask(q).a.ranked.forEach(p => assert(reviewsOf(p.id).every(r => r.publication) && reviewsOf(p.id).length, `${q}: ${p.name}`)));
    const g = ask('gaming laptop').a;
    assert(g.ranked.every(p => reviewsOf(p.id).some(r => r.publication)) && g.unreviewed > 0);
  },
  'gaming laptops have graphics cards': () => {
    ask('gaming laptop').a.ranked.forEach(p => assert(/rtx|gtx|radeon rx/i.test(JSON.stringify(p.specsSummary)), p.name));
  },
  'respects "not Apple"': () => {
    ask('phone with a great camera, not Apple').a.ranked.forEach(p => assert.notEqual(p.brand, 'Apple'));
  },
  'finds products by nickname': () => {
    assert.deepEqual(ask('sony xm5 vs bose qc ultra').c.productIds, ['sony-wh1000xm5', 'bose-qc-ultra']);
  },
  'follow-ups refine the question': () => {
    const before = ask('headphones for long flights').a.winner!;
    assert(priceOf(ask('headphones for long flights', 'something cheaper').a.winner!) < priceOf(before));
    assert.equal(ask('headphones for calls', 'actually a phone under 50k').c.category, 'Smartphones');
  },
  'asks when it cannot tell': () => assert.equal(ask('hello').a.tone, 'ask'),
  'says so when nothing fits': () => assert.equal(ask('phone under 5000').a.tone, 'none'),
  'never counts a review that is off topic': () => {
    const { a, c } = ask('Pixel 9 battery');
    a.relevant.forEach(r => assert(c.topics.some(t => topicsOf(r).includes(t))));
  },
  'ratings match the reviews': () => {
    SAMPLE_PRODUCTS.forEach(p => assert.equal(p.sampleReviewCount, reviewsOf(p.id).length, p.name));
    assert.equal(SAMPLE_PRODUCTS.reduce((n, p) => n + reviewsOf(p.id).length, 0), SAMPLE_REVIEWS.length);
  },
  'published reviews are named, linked and on topic': () => {
    const pub = SAMPLE_REVIEWS.filter(r => r.publication);
    assert(pub.length >= 100);
    const cat = new Map(SAMPLE_PRODUCTS.map(p => [p.id, p.category]));
    pub.forEach(r => {
      assert(/^https:\/\/[a-z0-9.]+\/.+/.test(r.url!) && r.takes!.length > 0, r.id);
      r.takes!.forEach(t => assert(CATEGORY_TOPICS[cat.get(r.productId)!].includes(t.topic), `${r.id} ${t.topic}`));
    });
    assert.equal(new Set(SAMPLE_REVIEWS.map(r => r.id)).size, SAMPLE_REVIEWS.length);
    assert.equal(new Set(SAMPLE_PRODUCTS.map(p => p.id)).size, SAMPLE_PRODUCTS.length);
  },
  'newer models are real, newer and reviewed': () => {
    const by = new Map(SAMPLE_PRODUCTS.map(p => [p.id, p]));
    Object.entries(NEWER).forEach(([a, b]) => {
      const [x, y] = [by.get(a)!, by.get(b)!];
      assert(x && y, a);
      assert(y.category === x.category && y.releaseYear > x.releaseYear && reviewsOf(b).length >= 3, a);
      assert(!NEWER[b], `${b} has a newer one too`);
    });
  },
  'every phone price was checked, once': () => {
    const phones = SAMPLE_PRODUCTS.filter(p => p.category === 'Smartphones').map(p => p.id).sort();
    assert.deepEqual([...Object.keys(IN_STOCK), ...SOLD_OUT, ...NOT_LISTED].sort(), phones);
  },
  'home page comments all come from real reviews': () => {
    const all = [...NEW_IN.flatMap(([id, a, b]) => [[id, ...a] as const, [id, ...b] as const]), ...DRIFT.flat(), ...SPOTLIGHT.flatMap(x => x.points.map(([pub, t]) => [x.id, pub, t] as const))];
    all.forEach(([id, pub, t]) => assert(reviewsAbout(id, t).find(r => r.publication === pub)?.url, `${id} ${pub} ${t}`));
    NEW_IN.forEach(([id, a, b]) => assert(reviewsAbout(id, a[1]).find(r => r.publication === a[0])!.sentiment === 'positive' && reviewsAbout(id, b[1]).find(r => r.publication === b[0])!.sentiment !== 'positive', id));
    SPOTLIGHT.forEach(x => assert(x.points.some(([pub, t]) => reviewsAbout(x.id, t).find(r => r.publication === pub)!.sentiment === 'negative'), x.id));
  },
  'videos belong to real products and are never repeated': () => {
    const ids = Object.values(VIDEOS).flat().map(v => v.id);
    assert.equal(new Set(ids).size, ids.length);
    ids.forEach(id => assert(/^[\w-]{11}$/.test(id), id));
    Object.keys(VIDEOS).forEach(id => assert(SAMPLE_PRODUCTS.some(p => p.id === id), id));
    assert(SAMPLE_REVIEWS.every(r => !/youtu/.test(r.url || '')));
  },
  'tips fit the product and link to the maker': () => {
    const of = (id: string) => tipsFor(SAMPLE_PRODUCTS.find(p => p.id === id)!).tips;
    let n = 0;
    SAMPLE_PRODUCTS.forEach(p => {
      const { tips } = tipsFor(p);
      if (tips.length) n++;
      assert.equal(new Set(tips.map(t => t.id)).size, tips.length, p.id);
      tips.forEach(t => {
        assert(t.steps.length > 1 && t.url.startsWith('https://') && makerOf(t.url), `${p.id} ${t.id}`);
        if (['Apple', 'Samsung', 'Google', 'Sony'].includes(p.brand)) assert.equal(makerOf(t.url), p.brand, `${p.id} ${t.id}`);
        if (t.id === 'sell' && p.category !== 'Headphones') assert(t.warn, `${p.id} has no warning before a wipe`);
      });
    });
    console.log(`      ${n} of ${SAMPLE_PRODUCTS.length} products have tips`);
    assert(!of('iphone-14').some(t => t.id === 'charge') && of('iphone-15').some(t => t.id === 'charge'));
    ['iphone-se-3', 'iphone-duo', 'oneplus-12', 'garmin-venu-3'].forEach(id => assert.equal(of(id).length, 0, id));
  },
  'every review is real': () => assert(SAMPLE_REVIEWS.every(r => r.publication && r.url)),
  'answers about products with real reviews never use unsourced lines': () => {
    SAMPLE_PRODUCTS.filter(p => reviewsOf(p.id).some(r => r.publication)).forEach(p => {
      const line = ask(p.name).a.catch;
      assert(/\(.+\)$/.test(line) || /^No complaints/.test(line), `${p.name}: ${line}`);
    });
  },
  'no product mixes real and made-up reviews': () => {
    SAMPLE_PRODUCTS.forEach(p => assert.equal(new Set(reviewsOf(p.id).map(r => Boolean(r.publication))).size <= 1, true, p.id));
  },
  'one review can be good on one topic and bad on another': () => {
    const mood = (t: 'battery' | 'camera') => reviewsAbout('iphone-17', t).find(r => r.publication === 'Macworld')!.sentiment;
    assert.deepEqual([mood('battery'), mood('camera')], ['positive', 'negative']);
    assert.equal(splitOn('airpods-pro-3')!.topic, 'comfort');
  },
};
let failed = 0;
Object.entries(tests).forEach(([name, run]) => {
  try { run(); console.log(`ok    ${name}`); } catch (e) { failed++; console.log(`FAIL  ${name}\n      ${(e as Error).message}`); }
});
if (failed) process.exit(1);
