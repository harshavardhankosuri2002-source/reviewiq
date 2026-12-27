import React, { useEffect, useMemo, useState } from 'react';
import { Product, ReviewSentiment } from '../types';
import { SAMPLE_PRODUCTS, SAMPLE_REVIEWS, SHOPPER_PERSONAS } from '../data/mockData';
import { formatINR } from '../utils/currency';
import { priceOf, searchScore } from '../utils/search';
import {
  CATEGORIES, CATEGORY_TOPICS, TOPICS, Topic, categoryLabel, catchPoints, countLabel, getProduct, isPublished, loved, lovedPoints,
  buyableFirst, gone, newerThan, priceNote, rank, reviewsAbout, reviewsOf, score, shops, similarTo, splitOn, theCatch, topicsOf,
} from './evidence';
import { joinList } from './ask';
import { hasProductPhoto } from '../components/ProductImage';
import { CHECKED } from '../data/prices';
import { Browse } from './Browse';
import { Drift, MotionButton, Spotlight } from './Spotlight';
import { Stage } from './Stage';
import { Opinion, ReportMistake } from './Opinion';
import { photoCredit } from '../data/photos';
import { AskBox, Dot, DotButtons, Legend, Link, Photo, PickButton, ProductRow, ProductTile, Reader, SaveButton, SourceLink, Takes, reviewMeta, usePageTitle, useSite } from './ui';

const PAGE = 12;
/** What people can still buy, then real reviews, then products with a photo, then the most reviewed. */
const byEvidence = (a: Product, b: Product) =>
  Number(Boolean(gone(a))) - Number(Boolean(gone(b))) || Number(isPublished(b.id)) - Number(isPublished(a.id)) || Number(hasProductPhoto(b.id)) - Number(hasProductPhoto(a.id)) || reviewsOf(b.id).length - reviewsOf(a.id).length || score(reviewsOf(b.id)) - score(reviewsOf(a.id));
const askPath = (turns: string[]) => `/ask?${turns.map(t => `q=${encodeURIComponent(t)}`).join('&')}`;

const PUBLISHED = SAMPLE_REVIEWS.length;
const PUBLICATIONS = new Set(SAMPLE_REVIEWS.map(r => r.publication)).size;

/* ============================== HOME ============================== */
const NEW_IN = ['iphone-duo', 'macbook-neo', 'apple-watch-series-11'];
const EXAMPLES = ['Laptop under 1 lakh for a student', 'Phone with a great camera', 'Watch for running'];

/** The front page says one thing at a time: ask, browse, why it is different, what is new. The proof lives one click deeper. */
export const Home: React.FC = () => {
  usePageTitle('');
  const { go } = useSite();
  const [typing, setTyping] = useState(false);
  return (
    <>
      <section className="hero">
        <Drift />
        <div className="hero-say" onFocus={() => setTyping(true)} onBlur={() => setTyping(false)}>
          <h1>Understand the experience behind the rating.</h1>
          <AskBox id="home-ask" label="Tell VOX what you need" placeholder="Headphones for long flights" onAsk={q => go(askPath([q]))} />
          <p className="tries">
            <span className="muted">Or try</span>
            {EXAMPLES.map(q => <Link key={q} to={askPath([q])}>{q}</Link>)}
          </p>
        </div>
        <div className="hero-show"><Stage paused={typing} /><MotionButton /></div>
      </section>

      <Browse />

      <Spotlight />

      <section className="sect">
        <h2 className="h2">New in</h2>
        <ul className="near newin">
          {NEW_IN.map(id => getProduct(id)!).map(p => (
            <li key={p.id}>
              <Link to={`/product/${p.id}`} tabIndex={-1} aria-hidden="true"><Photo product={p} /></Link>
              <h3><Link to={`/product/${p.id}`}>{p.name}</Link></h3>
              <span className="muted">{formatINR(p.priceMSRP)}</span>
            </li>
          ))}
        </ul>
        <Link className="more" to="/products">See all {SAMPLE_PRODUCTS.length} products</Link>
      </section>
    </>
  );
};

/** Every review on the site as one field of dots. */
const DotField: React.FC = () => {
  const { go } = useSite();
  const groups = useMemo(
    () =>
      CATEGORIES.map(c => {
        const products = SAMPLE_PRODUCTS.filter(p => p.category === c);
        const reviews = products.flatMap(p => reviewsOf(p.id));
        const n = (s: ReviewSentiment) => reviews.filter(r => r.sentiment === s).length;
        return { c, products: products.length, total: reviews.length, split: [['positive', n('positive')], ['mixed', n('mixed')], ['negative', n('negative')]] as [ReviewSentiment, number][] };
      }),
    []
  );
  return (
    <section className="field">
      <div className="field-head">
        <h2>Every dot is one real review. There are {PUBLISHED}, from {PUBLICATIONS} publications.</h2>
        <Legend />
      </div>
      <div className="groups">
        {groups.map(x => (
          <button key={x.c} type="button" className="group" onClick={() => go(`/products?category=${x.c}`)}>
            <span className="group-dots" aria-hidden="true">
              {x.split.flatMap(([s, n]) => Array.from({ length: n }, (_, i) => <span key={s + i} className={`dot ${s}`} />))}
            </span>
            <span className="group-name">{categoryLabel(x.c)}</span>
            <span className="muted">{x.products} products, {x.total} reviews</span>
          </button>
        ))}
      </div>
    </section>
  );
};

/** Two publications on opposite sides of the same question. */
const Split: React.FC<{ id: string }> = ({ id }) => {
  const s = splitOn(id);
  if (!s) return null;
  return (
    <div className="two">
      {[s.for, s.against].map(r => (
        <figure key={r.id}>
          <Dot s={r.sentiment} size={40} />
          <p className="says">{r.originalText}</p>
          <figcaption>{r.publication} on {TOPICS[s.topic].inline}. <SourceLink review={r} /></figcaption>
        </figure>
      ))}
    </div>
  );
};

/* ============================== PRODUCTS ============================== */
const PERSONA_TOPICS: Record<string, Topic[]> = {
  business_traveler: ['battery', 'anc', 'comfort', 'portable'],
  creative_audiophile: ['sound', 'camera', 'screen', 'performance'],
  value_student: ['value', 'battery', 'build'],
  power_user: ['performance', 'calls', 'software'],
};

export const Products: React.FC = () => {
  usePageTitle('Products');
  const { path, go } = useSite();
  const params = new URLSearchParams(path.split('?')[1] || '');
  const cat = params.get('category') || '';
  const q = params.get('q') || '';
  const brand = params.get('brand') || '';
  const max = Number(params.get('max')) || 0;
  const who = params.get('for') || '';
  const real = params.get('reviews') === 'published';
  const sort = params.get('sort') || (who ? 'fit' : 'evidence');
  const [count, setCount] = useState(PAGE);
  const [text, setText] = useState(q);
  useEffect(() => setText(q), [q]);
  useEffect(() => setCount(PAGE), [cat, q, brand, max, who, sort, real]);

  const set = (changes: Record<string, string>) => {
    const next = new URLSearchParams(params);
    Object.entries(changes).forEach(([k, v]) => (v ? next.set(k, v) : next.delete(k)));
    const s = next.toString();
    go(`/products${s ? `?${s}` : ''}`);
  };

  const [view, setViewState] = useState<'grid' | 'list'>(() => { try { return localStorage.getItem('vox-view') === 'list' ? 'list' : 'grid'; } catch { return 'grid'; } });
  const setView = (v: 'grid' | 'list') => { setViewState(v); try { localStorage.setItem('vox-view', v); } catch { /* private window */ } };

  const persona = SHOPPER_PERSONAS.find(p => p.id === who);
  const list = useMemo(() => {
    let out = SAMPLE_PRODUCTS.filter(
      p =>
        (!cat || p.category === cat) &&
        (!real || isPublished(p.id)) &&
        (!brand || p.brand.split(' / ').includes(brand)) &&
        (!max || priceOf(p) <= max) &&
        (!persona?.maxPrice?.[p.category] || priceOf(p) <= persona.maxPrice[p.category]) &&
        (!q || searchScore(p, q) > 0)
    );
    if (sort === 'price-up') out.sort((a, b) => priceOf(a) - priceOf(b));
    else if (sort === 'price-down') out.sort((a, b) => priceOf(b) - priceOf(a));
    else if (sort === 'new') out.sort((a, b) => b.releaseYear - a.releaseYear || byEvidence(a, b));
    else if (sort === 'fit' && persona) out = buyableFirst(rank(out, PERSONA_TOPICS[persona.id] || []));
    else out.sort((a, b) => (q ? searchScore(b, q) - searchScore(a, q) : 0) || byEvidence(a, b));
    return out;
  }, [cat, brand, max, persona, q, sort, real]);

  const brands = useMemo(
    () => [...new Set(SAMPLE_PRODUCTS.filter(p => !cat || p.category === cat).flatMap(p => p.brand.split(' / ')))].sort(),
    [cat]
  );
  const filtered = Boolean(cat || q || brand || max || who || real);

  return (
    <section className="sect first">
      <div className="list-head">
        <h1 className="h1">{cat ? categoryLabel(cat) : 'Products'}</h1>
        <p className="found">
          <span aria-live="polite">
            {list.length} {list.length === 1 ? 'product' : 'products'}
            {'. Prices are guides, not live'}
            {persona && sort === 'fit' ? `. Ranked on ${joinList((PERSONA_TOPICS[persona.id] || []).map(t => TOPICS[t].inline))}` : ''}
          </span>
          {filtered && <button type="button" className="linkish" onClick={() => go('/products')}>Clear filters</button>}
        </p>
      </div>
      <div className="tabs" role="group" aria-label="Category">
        <button type="button" aria-pressed={!cat} onClick={() => set({ category: '', brand: '' })}>All</button>
        {CATEGORIES.map(c => (
          <button key={c} type="button" aria-pressed={cat === c} onClick={() => set({ category: c, brand: '' })}>{categoryLabel(c)}</button>
        ))}
      </div>
      <div className="filters pills">
        <form onSubmit={e => { e.preventDefault(); set({ q: text.trim() }); }}>
          <label className="sr" htmlFor="f-q">Name or spec</label>
          <input id="f-q" type="search" value={text} onChange={e => { setText(e.target.value); if (!e.target.value) set({ q: '' }); }} placeholder="Name or spec" enterKeyHint="search" />
        </form>
        <div>
          <label className="sr" htmlFor="f-brand">Brand</label>
          <select id="f-brand" value={brand} onChange={e => set({ brand: e.target.value })}>
            <option value="">Any brand</option>
            {brands.map(b => <option key={b}>{b}</option>)}
          </select>
        </div>
        <div>
          <label className="sr" htmlFor="f-max">Price</label>
          <select id="f-max" value={max || ''} onChange={e => set({ max: e.target.value })}>
            <option value="">Any price</option>
            {[20000, 30000, 50000, 75000, 100000, 150000, 200000].map(n => <option key={n} value={n}>Under {formatINR(String(n))}</option>)}
          </select>
        </div>
        <div>
          <label className="sr" htmlFor="f-for">Shopping as</label>
          <select id="f-for" value={who} onChange={e => set({ for: e.target.value, sort: '' })}>
            <option value="">For anyone</option>
            {SHOPPER_PERSONAS.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
          </select>
        </div>
        <div>
          <label className="sr" htmlFor="f-sort">Order</label>
          <select id="f-sort" value={sort} onChange={e => set({ sort: e.target.value })}>
            {persona && <option value="fit">Best fit</option>}
            <option value="evidence">Most reviewed</option>
            <option value="price-up">Price, low to high</option>
            <option value="price-down">Price, high to low</option>
            <option value="new">Newest</option>
          </select>
        </div>
        <div className="views" role="group" aria-label="View">
          <button type="button" aria-pressed={view === 'grid'} onClick={() => setView('grid')}><svg width="16" height="16" viewBox="0 0 18 18" fill="currentColor" aria-hidden="true"><path d="M1 1h7v7H1zM10 1h7v7h-7zM1 10h7v7H1zM10 10h7v7h-7z" /></svg>Grid</button>
          <button type="button" aria-pressed={view === 'list'} onClick={() => setView('list')}><svg width="16" height="16" viewBox="0 0 18 18" fill="currentColor" aria-hidden="true"><path d="M1 2h16v3H1zM1 7.500h16v3H1zM1 13h16v3H1z" /></svg>List</button>
        </div>
      </div>


      {list.length ? (
        view === 'grid'
          ? <ul className="tiles">{list.slice(0, count).map(p => <ProductTile key={p.id} product={p} />)}</ul>
          : <ul className="rows">{list.slice(0, count).map(p => <ProductRow key={p.id} product={p} />)}</ul>
      ) : (
        <div className="empty">
          <p>Nothing matches all of that.</p>
          <button type="button" className="btn green" onClick={() => go('/products')}>Clear filters</button>
        </div>
      )}
      {list.length > count && (
        <button type="button" className="btn line wide" onClick={() => setCount(count + PAGE)}>
          Show {Math.min(PAGE, list.length - count)} more
        </button>
      )}
    </section>
  );
};

/* ============================== PRODUCT ============================== */
const SPEC_NAMES: Record<string, string> = {
  display: 'Screen', chipset: 'Chip', gpu: 'Graphics', battery: 'Battery', camera: 'Camera', weight: 'Weight', anc: 'Noise cancelling',
  driver: 'Driver', connectivity: 'Connections', sensors: 'Sensors', memory: 'Memory', ram: 'Memory', storage: 'Storage', ports: 'Ports', diveRating: 'Water rating',
};
const specName = (k: string) => SPEC_NAMES[k] || k.replace(/([A-Z])/g, ' $1').replace(/^./, c => c.toUpperCase());

export const ProductPage: React.FC<{ product: Product }> = ({ product: p }) => {
  usePageTitle(p.name);
  const { go, setPicks } = useSite();
  const all = reviewsOf(p.id);
  const [sel, setSel] = useState<string | null>(null);
  const [topic, setTopic] = useState<Topic | ''>('');
  const [mood, setMood] = useState<ReviewSentiment | ''>('');
  const topics = CATEGORY_TOPICS[p.category].filter(t => reviewsAbout(p.id, t).length);
  const quiet = CATEGORY_TOPICS[p.category].filter(t => !reviewsAbout(p.id, t).length);
  const list = all.filter(r => (!topic || topicsOf(r).includes(topic)) && (!mood || r.sentiment === mood));
  const credit = photoCredit(p.id);
  const split = splitOn(p.id);
  const newer = newerThan(p);

  return (
    <>
      <section className="product first">
        <div className="product-main">
          <Photo product={p} className="big" />
          <div className="product-id">
            <h1 className="h1">{p.name}</h1>
            <span className="price">{formatINR(p.priceMSRP)}<span className="muted note">{priceNote(p)}</span></span>
            <span className="shops">Today’s price: {shops(p).map(s => <a key={s.name} href={s.url} target="_blank" rel="noopener noreferrer">{s.name}</a>)}</span>
            <DotButtons reviews={all} selected={sel ?? all[0]?.id} onSelect={setSel} name={p.name} />
            <span>{countLabel(all)}{all.length > 0 && all.length < 5 ? ', too few to be sure' : ''}</span>
            <div className="acts"><PickButton product={p} /><SaveButton product={p} /></div>
          </div>
        </div>
        <Reader reviews={all} selected={sel} onSelect={setSel} />
      </section>

      {newer && (
        <section className="newer">
          <p><strong>There’s a newer one.</strong> The <Link to={`/product/${newer.id}`}>{newer.name}</Link> came out in {newer.releaseYear}, and this one in {p.releaseYear}. Buy this only if the price is right.</p>
          <button type="button" className="btn line" onClick={() => { setPicks([p.id, newer.id]); go('/compare'); }}>Compare them</button>
        </section>
      )}

      {all.length > 0 && <section className="sect">
        <div className="two wide-gap">
          <div>
            <h2 className="h2">Buy it for</h2>
            <ul className="points">{(lovedPoints(p).length ? lovedPoints(p) : [loved(p)]).map(x => <li key={x}>{x}</li>)}</ul>
          </div>
          <div>
            <h2 className="h2">Think twice about</h2>
            <ul className="points">{(catchPoints(p).length ? catchPoints(p) : [theCatch(p)]).map(x => <li key={x}>{x}</li>)}</ul>
          </div>
        </div>
      </section>}

      <Opinion kind="product" id={p.id} topics={CATEGORY_TOPICS[p.category]} />

      {split && (
        <section className="band">
          <h2 className="h2">Reviewers disagree on {TOPICS[split.topic].inline}</h2>
          <Split id={p.id} />
        </section>
      )}

      {topics.length > 0 && (
        <section className="sect">
          <h2 className="h2">What people talk about</h2>
          <ul className="topics">
            {topics.map(t => {
              const rs = reviewsAbout(p.id, t);
              return (
                <li key={t}>
                  <h3>{TOPICS[t].label}</h3>
                  <DotButtons reviews={rs} selected={sel} onSelect={id => { setSel(id); window.scrollTo({ top: 0, behavior: 'smooth' }); }} name={`${p.name}, ${TOPICS[t].label}`} />
                  <span>{countLabel(rs)}</span>
                </li>
              );
            })}
          </ul>
          {quiet.length > 0 && <p className="muted pad">No one mentions {joinList(quiet.map(t => TOPICS[t].inline), 'or')}.</p>}
        </section>
      )}

      <section className="sect">
        <AskBox id="product-ask" label={`Ask about the ${p.name}`} placeholder="How’s the battery?" onAsk={q => go(askPath([p.name, q]))} />
      </section>

      <section className="sect">
        <h2 className="h2">Specs</h2>
        {p.handTyped && <p className="muted pad">Typed in by hand, so check anything you rely on with the maker.</p>}
        <dl className="specs">
          {Object.entries(p.specsSummary).filter(([, v]) => v).map(([k, v]) => (
            <div key={k}><dt>{specName(k)}</dt><dd>{v}</dd></div>
          ))}
          <div><dt>Released</dt><dd>{p.releaseYear}</dd></div>
          <div><dt>Versions</dt><dd>{p.variants.join(', ')}</dd></div>
          <div><dt>Picture</dt><dd>{credit ? <>{credit.note ? `${credit.note}. ` : ''}<a href={credit.page} target="_blank" rel="noopener noreferrer">Photo by {credit.author}</a>, {credit.licenceUrl ? <a href={credit.licenceUrl} target="_blank" rel="noopener noreferrer">{credit.licence}</a> : credit.licence}, cropped</> : hasProductPhoto(p.id) ? 'Product photo' : 'Drawing. No openly licensed photo found yet'}</dd></div>
        </dl>
        <a className="more" href={p.officialUrl} target="_blank" rel="noopener noreferrer">See it on the maker’s site</a>
      </section>

      {all.length > 0 && (
        <section className="sect" id="reviews">
          <h2 className="h2">All {all.length} {all.length === 1 ? 'review' : 'reviews'}</h2>
          {all.length > 1 && (
            <div className="filters slim">
              <div>
                <label htmlFor="r-topic">About</label>
                <select id="r-topic" value={topic} onChange={e => setTopic(e.target.value as Topic | '')}>
                  <option value="">Anything</option>
                  {topics.map(t => <option key={t} value={t}>{TOPICS[t].label}</option>)}
                </select>
              </div>
              <div>
                <label htmlFor="r-mood">Feeling</label>
                <select id="r-mood" value={mood} onChange={e => setMood(e.target.value as ReviewSentiment | '')}>
                  <option value="">Any</option>
                  <option value="positive">Positive</option>
                  <option value="mixed">Mixed</option>
                  <option value="negative">Negative</option>
                </select>
              </div>
            </div>
          )}
          <ul className="reviews">
            {list.map(r => (
              <li key={r.id}>
                <Dot s={r.sentiment} size={22} />
                {r.takes ? (
                  <div>
                    <h3>{r.publication}</h3>
                    <Takes review={r} />
                    <SourceLink review={r} />
                  </div>
                ) : (
                  <div>
                    <h3>{r.title}</h3>
                    <p>{r.originalText}</p>
                    <span className="muted">{reviewMeta(r)}, {r.productVariant}</span>
                  </div>
                )}
              </li>
            ))}
          </ul>
          {!list.length && <p className="pad">No reviews match that.</p>}
          <p className="muted pad">Most reviews are written around launch, so later updates may have changed things.</p>
        </section>
      )}

      <ReportMistake id={p.id} />

      <section className="sect">
        <h2 className="h2">Close in price</h2>
        <ul className="near">
          {similarTo(p).map(x => (
            <li key={x.id}>
              <Link to={`/product/${x.id}`} tabIndex={-1} aria-hidden="true"><Photo product={x} /></Link>
              <h3><Link to={`/product/${x.id}`}>{x.name}</Link></h3>
              <span className="price">{formatINR(x.priceMSRP)}</span>
              <span className="minidots" role="img" aria-label={countLabel(reviewsOf(x.id))}>{reviewsOf(x.id).map(r => <Dot key={r.id} s={r.sentiment} />)}</span>
              <button type="button" className="btn line" onClick={() => { setPicks([p.id, x.id]); go('/compare'); }}>Compare these two</button>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
};

/* ============================== COMPARE ============================== */
export const Compare: React.FC = () => {
  usePageTitle('Compare');
  const { picks, setPicks, togglePick, go } = useSite();
  const [sel, setSel] = useState<string | null>(null);
  const [onlyDiff, setOnlyDiff] = useState(false);
  const items = picks.map(getProduct).filter(Boolean) as Product[];
  const add = (
    <div className="adder">
      <label htmlFor="add">Add a product</label>
      <select id="add" value="" onChange={e => e.target.value && togglePick(e.target.value)}>
        <option value="">Choose</option>
        {CATEGORIES.map(c => (
          <optgroup key={c} label={categoryLabel(c)}>
            {SAMPLE_PRODUCTS.filter(p => p.category === c && !picks.includes(p.id)).map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
          </optgroup>
        ))}
      </select>
    </div>
  );

  if (!items.length)
    return (
      <section className="sect first">
        <h1 className="h1">Compare</h1>
        <div className="empty">
          <p>Pick two or three products to see them side by side.</p>
          {add}
          <button type="button" className="btn green" onClick={() => setPicks(['iphone-17', 'pixel-10a'])}>Try iPhone 17 against Pixel 10a</button>
        </div>
      </section>
    );

  const cats = [...new Set(items.map(p => p.category))];
  const topics = CATEGORY_TOPICS[cats[0]].filter(t => cats.every(c => CATEGORY_TOPICS[c].includes(t)) && items.some(p => reviewsAbout(p.id, t).length));
  const specKeys = [...new Set(items.flatMap(p => Object.keys(p.specsSummary).filter(k => p.specsSummary[k])))];
  const same = (k: string) => items.every(p => p.specsSummary[k] === items[0].specsSummary[k]);
  const every = items.flatMap(p => reviewsOf(p.id));
  // Name a leader only when every product has been reviewed on the topic and the leader has more than one review
  const leads = topics
    .filter(t => items.every(p => reviewsAbout(p.id, t).length))
    .map(t => {
      const o = [...items].sort((a, b) => score(reviewsAbout(b.id, t)) - score(reviewsAbout(a.id, t)));
      const clear = o.length > 1 && score(reviewsAbout(o[0].id, t)) - score(reviewsAbout(o[1].id, t)) >= 0.1;
      return clear && reviewsAbout(o[0].id, t).length > 1 ? { t, id: o[0].id } : null;
    })
    .filter(Boolean) as { t: Topic; id: string }[];
  const cheapest = [...items].sort((a, b) => priceOf(a) - priceOf(b))[0];

  return (
    <section className="sect first">
      <h1 className="h1">{items.length > 1 ? items.map(p => p.name).join(' or ') + '?' : 'Add one more'}</h1>
      {items.length > 1 && (
        <p className="lede">
          {items.map(p => {
            const wins = leads.filter(l => l.id === p.id).map(l => TOPICS[l.t].inline);
            const good = [...(wins.length ? [`better reviews on ${joinList(wins)}`] : []), ...(p === cheapest && priceOf(p) < Math.max(...items.map(priceOf)) ? ['the lower price'] : [])];
            return good.length ? <span key={p.id}><strong>{p.name}</strong> has {joinList(good)}. </span> : null;
          })}
          {!leads.length && 'The reviews don’t separate them, so go by specs and price.'}
        </p>
      )}
      <div className="scroll">
        <table className="cmp">
          <thead>
            <tr>
              <th scope="col"><span className="sr">Feature</span></th>
              {items.map(p => (
                <th scope="col" key={p.id}>
                  <Photo product={p} />
                  <Link to={`/product/${p.id}`} className="cmp-name">{p.name}</Link>
                  <span className="price">{formatINR(p.priceMSRP)}<span className="muted note">{priceNote(p)}</span></span>
                  <button type="button" className="linkish" onClick={() => togglePick(p.id)} aria-label={`Remove ${p.name}`}>Remove</button>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            <tr><th scope="row">All reviews</th>{items.map(p => <td key={p.id}><DotButtons reviews={reviewsOf(p.id)} selected={sel} onSelect={setSel} name={p.name} />{countLabel(reviewsOf(p.id))}</td>)}</tr>
            {topics.map(t => (
              <tr key={t}>
                <th scope="row">{TOPICS[t].label}</th>
                {items.map(p => {
                  const rs = reviewsAbout(p.id, t);
                  return <td key={p.id}>{rs.length ? <DotButtons reviews={rs} selected={sel} onSelect={setSel} name={`${p.name}, ${TOPICS[t].label}`} /> : <span className="muted">No reviews</span>}</td>;
                })}
              </tr>
            ))}
            <tr><th scope="row">Loved</th>{items.map(p => <td key={p.id}>{loved(p)}</td>)}</tr>
            <tr><th scope="row">The catch</th>{items.map(p => <td key={p.id}>{theCatch(p)}</td>)}</tr>
            {specKeys.filter(k => !onlyDiff || !same(k)).map(k => (
              <tr key={k}><th scope="row">{specName(k)}</th>{items.map(p => <td key={p.id}>{p.specsSummary[k] || <span className="muted">Not listed</span>}</td>)}</tr>
            ))}
          </tbody>
        </table>
      </div>
      {sel && <div className="under"><Reader reviews={every} selected={sel} onSelect={setSel} showProduct /></div>}
      <div className="cmp-foot">
        {items.length < 3 && add}
        {specKeys.some(same) && items.length > 1 && (
          <label className="check"><input type="checkbox" checked={onlyDiff} onChange={e => setOnlyDiff(e.target.checked)} /> Only show specs that differ</label>
        )}
        <button type="button" className="btn line" onClick={() => go(askPath([items.map(p => p.name).join(' vs ')]))}>Ask VOX to choose</button>
      </div>
    </section>
  );
};

/* ============================== SAVED ============================== */
export const Saved: React.FC<{ userName: string; isGuest: boolean; onProfile: () => void }> = ({ userName, isGuest, onProfile }) => {
  usePageTitle('Saved');
  const { saved, setPicks, go } = useSite();
  const items = saved.map(getProduct).filter(Boolean) as Product[];
  return (
    <section className="sect first">
      <h1 className="h1">Saved</h1>
      <div className="found">
        <span>{isGuest ? 'Kept in this browser only.' : `${userName}’s list, kept in this browser only.`}</span>
        <button type="button" className="linkish" onClick={onProfile}>{isGuest ? 'Use a named list' : 'Switch list'}</button>
      </div>
      {items.length ? (
        <>
          <ul className="rows">{items.map(p => <ProductRow key={p.id} product={p} />)}</ul>
          {items.length > 1 && (
            <button type="button" className="btn green" onClick={() => { setPicks(items.slice(0, 3).map(p => p.id)); go('/compare'); }}>
              Compare {items.length > 3 ? 'the first three' : items.length === 2 ? 'both' : 'all three'}
            </button>
          )}
        </>
      ) : (
        <div className="empty">
          <p>Nothing saved yet. Press Save on any product to keep it here.</p>
          <Link className="btn green" to="/products">Browse products</Link>
        </div>
      )}
    </section>
  );
};

/* ============================== HOW IT WORKS ============================== */
/** Five invented ratings for the fake-review demo. They belong to no product. */
const FOOL = ([[4, 'positive'], [2, 'negative'], [4, 'positive'], [3, 'mixed'], [4, 'positive']] as const).map(([rating, sentiment], i) => ({ id: `fool-${i}`, rating, sentiment }));

export const HowItWorks: React.FC = () => {
  usePageTitle('How VOX counts');
  const real = FOOL;
  const [fakes, setFakes] = useState(0);
  const avg = (sum: number, n: number) => (sum / n).toFixed(1);
  const sum = real.reduce((s, r) => s + r.rating, 0);

  return (
    <>
      <section className="sect first">
        <h1 className="h1 huge">How VOX counts</h1>
        <ol className="steps">
          <li><h2>Read every review.</h2><p>Each one becomes a dot: positive, mixed or negative.</p></li>
          <li><h2>Sort by topic.</h2><p>A review counts for battery only if it talks about battery. A review can be green for battery and hollow for the camera.</p></li>
          <li><h2>Distrust small numbers.</h2><p>One perfect review scores {Math.round((2 / 3) * 100)} out of 100. Five score {Math.round((6 / 7) * 100)}. A mixed review counts half.</p></li>
          <li><h2>Show the evidence.</h2><p>Every score is made of dots, and every dot opens the review behind it.</p></li>
        </ol>
      </section>

      <DotField />

      <section className="band">
        <h2 className="h2">Try to fool it</h2>
        <p>Here are five ratings for a made-up product. Add fake five-star reviews to them. They all arrive on the same day with the same wording, as paid reviews often do.</p>
        <div className="fool-dots" aria-hidden="true">
          {real.map(r => <span key={r.id} className={`dot ${r.sentiment}`} />)}
          {Array.from({ length: fakes }, (_, i) => <span key={i} className="dot fake" />)}
        </div>
        <div className="fool">
          <div><span className="muted">Ordinary average</span><strong>{avg(sum + fakes * 5, real.length + fakes)}</strong></div>
          <div><span className="muted">VOX, ignoring copies</span><strong>{avg(sum, real.length)}</strong></div>
          <div className="acts">
            <button type="button" className="btn white" onClick={() => setFakes(f => Math.min(60, f + 20))} disabled={fakes >= 60}>Add 20 fakes</button>
            {fakes > 0 && <button type="button" className="btn ghost" onClick={() => setFakes(0)}>Remove them</button>}
          </div>
        </div>
        <p className="muted">This demo shows the rule on made-up copies. Catching clever fakes needs real data and more work.</p>
      </section>

      <section className="sect">
        <h2 className="h2">What you can rely on</h2>
        <div className="prose">
          <p><strong>Every review is real.</strong> {PUBLISHED} reviews from {PUBLICATIONS} publications. VOX sums up each point in its own words and links to the original. Whether a point is good, mixed or bad was judged by hand, so open the link before you rely on one. {SAMPLE_PRODUCTS.filter(p => !isPublished(p.id)).length} products have no real review yet, and VOX says so instead of guessing.</p>
          <p><strong>Nobody pays VOX.</strong> There are no ads, no paid placements, no commission on the shop links and nothing to unlock. If that ever changes, this page will say so first.</p>
          <p><strong>Prices are not live.</strong> Phone prices were looked up on Flipkart on {CHECKED}, for the cheapest new version in stock. Phones it no longer sells are marked and listed last. Other products show a launch price, or a rough guide typed in by hand. Use the shop links on each product for today’s price.</p>
          <p><strong>The assistant can be wrong.</strong> Fixed rules do the counting and the ranking. In Ask VOX, Google’s Gemini holds the conversation. It can only look products up in these reviews, but it can still word something badly, so check the reviews under its reply.</p>
        </div>
        <h2 className="h2">Corrections</h2>
        <div className="prose">
          <p>25 December 2026: checked about 340 older reviews against the original pages. Removed 4 with dead links, reworded 12 that were unfair or incomplete, and took down the last invented reviews from the first version of this prototype.</p>
          <p>Seen something wrong? Every product page has a “Report a mistake” link.</p>
        </div>
      </section>
    </>
  );
};

/* ============================== PHOTO CREDITS ============================== */
export const Credits: React.FC = () => {
  usePageTitle('Photo credits');
  return (
    <section className="sect first">
      <h1 className="h1">Photo credits</h1>
      <p className="lede">These photos come from Wikimedia Commons under open licences. VOX crops them to fit.</p>
      <dl className="specs credits">
        {SAMPLE_PRODUCTS.map(p => ({ p, c: photoCredit(p.id) })).filter(x => x.c).map(({ p, c }) => (
          <div key={p.id}>
            <dt><Link to={`/product/${p.id}`}>{p.name}</Link></dt>
            <dd><a href={c!.page} target="_blank" rel="noopener noreferrer">{c!.author}</a>, {c!.licenceUrl ? <a href={c!.licenceUrl} target="_blank" rel="noopener noreferrer">{c!.licence}</a> : c!.licence}{c!.note && <span className="muted">. {c!.note}</span>}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
};

export const NotFound: React.FC = () => {
  usePageTitle('Page not found');
  return (
    <section className="sect first">
      <h1 className="h1">That page isn’t here.</h1>
      <Link className="btn green" to="/products">Browse products</Link>
    </section>
  );
};
