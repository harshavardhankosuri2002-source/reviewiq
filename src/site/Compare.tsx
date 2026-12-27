import React, { useRef, useState } from 'react';
import { TileImage } from '../components/ProductImage';
import { FACTS } from '../data/facts';
import { SAMPLE_PRODUCTS } from '../data/mockData';
import { tintOf } from '../data/tints';
import { Product } from '../types';
import { priceOf } from '../utils/search';
import { joinList } from './ask';
import { CATEGORIES, CATEGORY_TOPICS, TOPICS, Topic, Verdict, categoryLabel, countLabel, getProduct, priceNote, reviewsAbout, reviewsOf, score, verdict } from './evidence';
import { ROWS, specValue, useSheets } from './Sheet';
import { Link, usePageTitle, useSite } from './ui';

export const Word: React.FC<{ v: Verdict }> = ({ v }) => <span className={`word ${v.word.toLowerCase()}`}>{v.word}</span>;

const MOST = 4;
const ONE: Record<string, string> = { Smartphones: 'phone', Laptops: 'laptop', Tablets: 'tablet', Wearables: 'watch', Headphones: 'pair' };
const TRY: Record<string, string[]> = {
  Smartphones: ['iphone-17', 'pixel-10a'], Laptops: ['macbook-air-13-m5', 'dell-xps-14-2026'], Tablets: ['ipad-air-11-m4', 'oneplus-pad-3'],
  Wearables: ['apple-watch-series-11', 'apple-watch-se-3'], Headphones: ['sony-wh1000xm6', 'bose-qc-ultra'],
};
/** The lists are grouped by brand, so names that make sense alone drop it. A OnePlus 12 does not. */
const ALONE = ['Apple', 'Samsung', 'Google', 'Sony', 'Bose', 'Garmin', 'Microsoft', 'Dell', 'ASUS', 'Lenovo'];
const short = (p: Product) => (ALONE.includes(p.brand) ? p.name.replace(`${p.brand} `, '') : p.name);
interface Line { label: string; cells: React.ReactNode[]; same: boolean }

/** Choose a product in any column. The photos stay on screen while the rows scroll past. */
export const Compare: React.FC = () => {
  usePageTitle('Compare');
  const { picks, setPicks, go } = useSite();
  const items = picks.map(getProduct).filter(Boolean) as Product[];
  const [wanted, setWanted] = useState('Smartphones');
  const cat = items[0]?.category || wanted;
  const [onlyDiff, setOnlyDiff] = useState(false);
  const [open, setOpen] = useState<string[]>([]);
  const sheets = useSheets(items.map(p => p.id));
  const head = useRef<HTMLDivElement>(null), body = useRef<HTMLDivElement>(null);
  // On a phone the columns scroll sideways, and the photos have to move with them
  const follow = (from: React.RefObject<HTMLDivElement>, to: React.RefObject<HTMLDivElement>) => () => {
    if (from.current && to.current && Math.abs(from.current.scrollLeft - to.current.scrollLeft) > 1) to.current.scrollLeft = from.current.scrollLeft;
  };
  const one = ONE[cat] || 'product';
  const many = categoryLabel(cat).toLowerCase();

  const pool = SAMPLE_PRODUCTS.filter(p => p.category === cat);
  const brands = [...new Set(pool.map(p => p.brand))].sort();
  const put = (k: number, id: string) => {
    const next = [...picks];
    if (id) next[Math.min(k, next.length)] = id; else next.splice(k, 1);
    setPicks(next);
  };

  const line = (label: string, texts: (string | undefined)[], cells: React.ReactNode[]): Line => ({ label, cells, same: new Set(texts).size === 1 });
  const blank = <span className="muted">Not confirmed</span>;
  const key = (ROWS[cat] || []).filter(r => r[0] !== 'Reviewers').map(([label, value]) => {
    const t = items.map(p => value(FACTS[p.id] || {}, p));
    return { any: t.some(Boolean), ...line(label, t, items.map((p, i) => (label === 'Price' ? <>{t[i]}<small>{priceNote(p)}</small></> : t[i] || blank))) };
  }).filter(r => r.any);
  const topics = CATEGORY_TOPICS[cat].filter(t => items.some(p => reviewsAbout(p.id, t).length));
  const says = [
    line('Overall', items.map(p => countLabel(reviewsOf(p.id))), items.map(p => countLabel(reviewsOf(p.id)))),
    ...topics.map(t => {
      const vs = items.map(p => verdict(p.id, t));
      return line(TOPICS[t].label, vs.map(v => v?.word), vs.map(v => (v ? <><Word v={v} /><span>{v.say}. {v.from.url ? <a href={v.from.url} target="_blank" rel="noopener noreferrer">{v.from.publication}</a> : v.from.publication}</span></> : <span className="muted">No one reviewed this</span>)));
    }),
  ];
  const at = (id: string, group: string, name: string) => sheets[id]?.groups.find(g => g[0] === group)?.[1].find(r => r[0] === name)?.[1];
  // Every group and spec that any of them has, in the order of the sheets
  const full = [...new Set(items.flatMap(p => (sheets[p.id]?.groups || []).map(g => g[0])))].map(g => ({
    g,
    rows: [...new Set(items.flatMap(p => (sheets[p.id]?.groups.find(x => x[0] === g)?.[1] || []).map(r => r[0])))]
      .filter(n => !['Brand', 'Model', 'Price in India'].includes(n))
      .map(n => { const t = items.map(p => at(p.id, g, n)); return line(n, t, items.map((p, i) => (t[i] ? specValue(p, t[i]!) : blank))); }),
  }));
  const ready = items.length > 0 && items.every(p => sheets[p.id] !== undefined);
  const show = (rows: Line[]) => rows.filter(r => !onlyDiff || items.length < 2 || !r.same);

  // Name a leader only when every product has been reviewed on the topic and the leader has more than one review
  const leads = items.length < 2 ? [] : topics.filter(t => items.every(p => reviewsAbout(p.id, t).length)).flatMap((t: Topic) => {
    const o = [...items].sort((a, b) => score(reviewsAbout(b.id, t)) - score(reviewsAbout(a.id, t)));
    const clear = score(reviewsAbout(o[0].id, t)) - score(reviewsAbout(o[1].id, t)) >= 0.1;
    return clear && reviewsAbout(o[0].id, t).length > 1 ? [{ t, id: o[0].id }] : [];
  });
  const cheapest = [...items].sort((a, b) => priceOf(a) - priceOf(b))[0];
  const lines = items.length < 2 ? [] : items.flatMap(p => {
    const wins = leads.filter(l => l.id === p.id).map(l => TOPICS[l.t].inline);
    const good = [...(wins.length ? [`better reviews on ${joinList(wins)}`] : []), ...(p === cheapest && priceOf(p) < Math.max(...items.map(priceOf)) ? ['the lowest price'] : [])];
    return good.length ? [<React.Fragment key={p.id}><strong>{p.name}</strong> has {good.join(', and ')}. </React.Fragment>] : [];
  });

  const table = (rows: Line[]) => (
    <>{rows.map(r => (
      <div role="row" className="vs-row" key={r.label}>
        <span role="rowheader"><span>{r.label}</span></span>
        {r.cells.map((c, i) => <div role="cell" key={items[i].id}>{c}</div>)}
      </div>
    ))}{!rows.length && <p className="muted vs-none">These are all the same.</p>}</>
  );

  return (
    <section className="sect first vs" style={{ '--n': Math.max(2, Math.min(MOST, items.length + 1)) } as React.CSSProperties}>
      <h1 className="h1">Compare {many}</h1>
      <p className="lede">{lines.length ? lines : items.length > 1 ? 'The reviews don’t separate them, so go by specs and price.' : `Choose a ${one} in any column. You can compare up to four.`}</p>
      <div className="vs-kinds" role="group" aria-label="What to compare">
        {CATEGORIES.map(c => <button type="button" key={c} aria-pressed={c === cat} onClick={() => { if (c !== cat) { setPicks([]); setWanted(c); } }}>{categoryLabel(c)}</button>)}
      </div>

      <div className="vs-head" ref={head} onScroll={follow(head, body)}>
        <div className="vs-cols">
          <label className="check"><input type="checkbox" checked={onlyDiff} onChange={e => setOnlyDiff(e.target.checked)} /> Only show differences</label>
          {Array.from({ length: MOST }, (_, k) => {
            const p = items[k];
            return (
              <div key={k} className={p || k <= Math.max(1, items.length) ? undefined : 'spare'}>
                {p ? (
                  <div className="vs-pic" style={{ background: tintOf(p.id) }}>
                    <Link to={`/product/${p.id}`} aria-label={`Open ${p.name}`}><TileImage product={p} /></Link>
                    <button type="button" onClick={() => put(k, '')} aria-label={`Remove ${p.name}`}><svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="2.200" aria-hidden="true"><path d="M2 2l10 10M12 2L2 12" /></svg></button>
                  </div>
                ) : <div className="vs-pic empty" aria-hidden="true" />}
                <select value={p?.id || ''} onChange={e => put(k, e.target.value)} aria-label={p ? `Change ${p.name}` : `Choose a ${one} for column ${k + 1}`}>
                  <option value="">{p ? 'Remove' : `Choose a ${one}`}</option>
                  {brands.map(b => {
                    const list = pool.filter(x => x.brand === b && (x.id === p?.id || !picks.includes(x.id))).sort((x, y) => y.releaseYear - x.releaseYear);
                    return list.length > 0 && <optgroup key={b} label={b}>{list.map(x => <option key={x.id} value={x.id}>{short(x)}</option>)}</optgroup>;
                  })}
                </select>
              </div>
            );
          })}
        </div>
      </div>

      {items.length ? (
        <div className="vs-body" ref={body} onScroll={follow(body, head)} role="table" aria-label={`${joinList(items.map(p => p.name))} compared`}>
          <h2>Key specs</h2>
          {table(show(key))}
          <h2>What reviewers say</h2>
          {table(show(says))}
          {ready && (
            <>
              <div className="vs-all"><h2>Every spec</h2><button type="button" className="btn line" onClick={() => setOpen(open.length === full.length ? [] : full.map(x => x.g))}>{open.length === full.length ? 'Close all' : 'Open all'}</button></div>
              {full.map(({ g, rows }) => {
                const is = open.includes(g);
                return (
                  <React.Fragment key={g}>
                    <h3><button type="button" aria-expanded={is} onClick={() => setOpen(o => (is ? o.filter(x => x !== g) : [...o, g]))}><span>{g}</span><svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2"><path d={is ? 'M2 8h12' : 'M2 8h12M8 2v12'} /></svg></button></h3>
                    {is && table(show(rows))}
                  </React.Fragment>
                );
              })}
            </>
          )}
        </div>
      ) : (
        <button type="button" className="btn green vs-try" onClick={() => setPicks(TRY[cat])}>Try {TRY[cat].map(id => short(getProduct(id)!)).join(' and ')}</button>
      )}
      {items.length > 1 && <div className="cmp-foot"><button type="button" className="btn line" onClick={() => go(`/ask?q=${encodeURIComponent(items.map(p => p.name).join(' vs '))}`)}>Ask VOX to choose</button></div>}
    </section>
  );
};
