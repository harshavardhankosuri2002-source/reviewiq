import React, { useEffect, useState } from 'react';
import { TileImage } from '../components/ProductImage';
import { FACTS, Facts } from '../data/facts';
import { FLATS } from '../data/flats';
import { SAMPLE_PRODUCTS } from '../data/mockData';
import { tintOf } from '../data/tints';
import { Product } from '../types';
import { formatINR } from '../utils/currency';
import { priceOf } from '../utils/search';
import { gone, positives, priceNote, reviewsOf, shops } from './evidence';
import { Link, useSite } from './ui';

/** One product's full spec sheet, from public/specs. */
export interface Sheet { src: string; url: string; ver?: string; groups: [string, [string, string][]][]; miss: string[] }
const kept: Record<string, Promise<Sheet | null>> = {};
const load = (id: string) => (kept[id] ||= fetch(`/specs/${id}.json`).then(r => (r.ok ? r.json() : null)).catch(() => null).then(s => { if (!s) delete kept[id]; return s; }));

/** undefined while loading, null if it could not be fetched. */
export function useSheets(ids: string[]): Record<string, Sheet | null | undefined> {
  const [got, setGot] = useState<Record<string, Sheet | null>>({});
  const key = ids.join();
  useEffect(() => {
    let here = true;
    key.split(',').filter(Boolean).forEach(id => load(id).then(s => here && setGot(g => ({ ...g, [id]: s }))));
    return () => { here = false; };
  }, [key]);
  return got;
}

const priced = (p: Product) => shops(p).some(s => s.price);
export const priceText = (p: Product) => (priced(p) ? `From ${formatINR(p.priceMSRP)}` : `About ${formatINR(p.priceMSRP)}`);
/** In the sheet files "@" stands for the price, which lives with the other prices. */
export const specValue = (p: Product, v: string) => (v === '@' ? `${priceText(p)}. ${priceNote(p)}` : v);

/** Every spec, in groups. General is open to begin with, so the page stays calm. */
export const FullSpecs: React.FC<{ product: Product }> = ({ product: p }) => {
  const sheet = useSheets([p.id])[p.id];
  const [open, setOpen] = useState<string[]>(['General']);
  if (!sheet) return sheet === null ? <p className="muted pad">The full list didn’t load. Reload the page to try again.</p> : <div className="full" aria-busy="true" style={{ minHeight: 640 }} />;
  const names = sheet.groups.map(g => g[0]);
  const all = names.every(n => open.includes(n));
  return (
    <div className="full">
      <div className="full-top">
        <h3>Every spec</h3>
        <button type="button" className="btn line" onClick={() => setOpen(all ? ['General'] : names)}>{all ? 'Close them' : 'Open all'}</button>
      </div>
      {sheet.ver && <p className="muted full-ver">For the version with {sheet.ver}. Others differ.</p>}
      {sheet.groups.map(([name, rows]) => {
        const is = open.includes(name);
        return (
          <section key={name}>
            <h4><button type="button" aria-expanded={is} onClick={() => setOpen(o => (is ? o.filter(x => x !== name) : [...o, name]))}>{name}<svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2"><path d={is ? 'M2 8h12' : 'M2 8h12M8 2v12'} /></svg></button></h4>
            {is && <dl>{rows.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{specValue(p, v)}</dd></div>)}</dl>}
          </section>
        );
      })}
      <p className="muted full-end">{sheet.miss.length > 0 && `Not confirmed, so left out: ${sheet.miss.map((m, i) => (i && !/^(?:AI|ECG|GPS|NFC|RAM|SIM|USB|HDMI|Wi-Fi|Bluetooth|Thunderbolt|3\.5)/.test(m) && !/^eSIM/.test(m) ? m.charAt(0).toLowerCase() + m.slice(1) : m)).join('; ')}. `}Details from <a href={sheet.url} target="_blank" rel="noopener noreferrer">{sheet.src}</a>, December 2026.</p>
    </div>
  );
};

export type Row = [label: string, value: (f: Facts, p: Product) => string | undefined, tag?: string, measure?: (f: Facts, p: Product) => number | undefined];
const inches = (f: Facts) => (f.screen ? `${f.screen}″` : undefined);
const people = (p: Product) => { const r = reviewsOf(p.id); return r.length ? `${positives(r)} of ${r.length} positive` : 'No reviews yet'; };
const PRICE: Row = ['Price', (_, p) => priceText(p), 'Cheapest', (_, p) => -priceOf(p)];
const REVIEWS: Row = ['Reviewers', (_, p) => people(p)];
const WEIGHT: Row = ['Weight', f => f.weight, 'Lightest', f => (f.g ? -f.g : undefined)];
const SIZE: Row = ['Size', f => f.size, 'Thinnest', f => (f.d ? -f.d[2] : undefined)];
const SCREEN: Row = ['Screen', inches, 'Biggest', f => f.screen];
export const ROWS: Record<string, Row[]> = {
  Smartphones: [PRICE, REVIEWS, WEIGHT, SIZE, SCREEN, ['Main camera', f => f.camera], ['Battery', f => f.battery], ['Chip', f => f.chip], ['Memory', f => f.memory], ['Storage', f => f.storage], ['Water rating', f => f.water], ['Colours', f => f.colours]],
  Tablets: [PRICE, REVIEWS, WEIGHT, SIZE, SCREEN, ['Battery', f => f.battery], ['Chip', f => f.chip], ['Memory', f => f.memory], ['Storage', f => f.storage], ['Colours', f => f.colours]],
  Laptops: [PRICE, REVIEWS, WEIGHT, SIZE, SCREEN, ['Battery', f => f.battery], ['Chip', f => f.chip], ['Memory', f => f.memory], ['Storage', f => f.storage], ['Graphics', f => f.graphics]],
  Wearables: [PRICE, REVIEWS, ['Works with', f => f.worksWith], ['Weight', f => f.weight], ['Size', f => f.size], ['Screen', inches], ['Battery', f => f.battery], ['Water rating', f => f.water], ['Chip', f => f.chip], ['Colours', f => f.colours]],
  Headphones: [PRICE, REVIEWS, ['Style', f => f.style], WEIGHT, ['Size', f => f.size], ['Battery', f => f.battery], ['Bluetooth', f => f.bluetooth], ['Water rating', f => f.water], ['Colours', f => f.colours]],
};
const folds = (p: Product) => /open$/.test(FACTS[p.id]?.size || '') || /fold|flip|razr|duo|oneplus-open/.test(p.id);
/** An Apple Watch and an Android-only watch are never a real choice for one person. */
const clash = (a: Product, b: Product) => [a, b].map(x => FACTS[x.id]?.worksWith).sort().join() === 'Android only,iPhone only';
const styleOf = (p: Product) => FACTS[p.id]?.style || '';

/** Two rivals a buyer would weigh up: a similar price and age, and the same kind of thing. */
export function rivals(p: Product): Product[] {
  const far = (x: Product) => Math.abs(Math.log(priceOf(x) / priceOf(p))) + Math.abs(x.releaseYear - p.releaseYear) * 0.18
    + (folds(x) !== folds(p) ? 0.5 : 0) + ((styleOf(x) === 'Earbuds') !== (styleOf(p) === 'Earbuds') ? 1 : 0) + (clash(x, p) ? 2 : 0) + (reviewsOf(x.id).length ? 0 : 0.5);
  return SAMPLE_PRODUCTS.filter(x => x.category === p.category && x.id !== p.id && !gone(x)).sort((a, b) => far(a) - far(b)).slice(0, 2);
}

/** The product beside two rivals, photos first. */
export const Beside: React.FC<{ product: Product }> = ({ product: p }) => {
  const { go, setPicks } = useSite();
  const [others, setOthers] = useState(() => rivals(p));
  const items = [p, ...others];
  const f = (x: Product) => FACTS[x.id] || {};
  // Upright, straightened phone photos can be drawn to one scale. Other photos cannot, so no claim is made about them.
  const tall = p.category === 'Smartphones' && items.every(x => FLATS[x.id] && f(x).d && (FLATS[x.id].ratio > 1.8 || folds(x))) ? Math.max(...items.map(x => f(x).d![0])) : 0;
  const rows = (ROWS[p.category] || []).map(([label, value, tag, measure]) => {
    const vals = items.map(x => value(f(x), x));
    const n = measure && !(label === 'Size' && items.some(folds)) && !(label === 'Weight' && new Set(items.map(styleOf)).size > 1) && !(label === 'Price' && items.some(x => !priced(x))) ? items.map(x => measure(f(x), x)) : [];
    const top = n.length && n.every(x => x !== undefined) ? Math.max(...(n as number[])) : null;
    const best = top !== null && n.filter(x => x === top).length === 1 ? n.indexOf(top) : -1;
    return { label, vals, tag, best };
  }).filter(r => r.vals.filter(Boolean).length > 1);
  return (
    <section className="sect beside">
      <div className="beside-top"><h2 className="h2">How it compares</h2>{tall > 0 && <p className="muted">Photos are to the same scale</p>}</div>
      <div className="beside-grid" role="table" aria-label={`${p.name} beside ${others.map(x => x.name).join(' and ')}`}>
        <div role="row" className="beside-row heads">
          <span role="columnheader"><span className="sr">Feature</span></span>
          {items.map(x => (
            <div role="columnheader" key={x.id}>
              <span className="beside-pic" style={{ background: tintOf(x.id) }}><span style={tall ? { height: `${(f(x).d![0] / tall) * 100}%` } : undefined}><TileImage product={x} /></span></span>
              {x.id === p.id ? <strong>{x.name}</strong> : <Link to={`/product/${x.id}`}>{x.name}</Link>}
            </div>
          ))}
        </div>
        {rows.map(r => (
          <div role="row" className="beside-row" key={r.label}>
            <span role="rowheader">{r.label}</span>
            {r.vals.map((v, i) => <span role="cell" key={items[i].id} className={r.best === i ? 'win' : undefined}>{v ? <span>{v}</span> : <span className="muted">Not confirmed</span>}{r.best === i && <em>{r.tag}</em>}</span>)}
          </div>
        ))}
      </div>
      <div className="beside-foot">
        <label className="sr" htmlFor="swap">Compare with a different product</label>
        <select id="swap" value="" onChange={e => { const x = SAMPLE_PRODUCTS.find(y => y.id === e.target.value); if (x) setOthers(o => [x, o[0]]); }}>
          <option value="">Compare with another</option>
          {SAMPLE_PRODUCTS.filter(x => x.category === p.category && !items.includes(x)).map(x => <option key={x.id} value={x.id}>{x.name}</option>)}
        </select>
        <button type="button" className="btn green" onClick={() => { setPicks(items.map(x => x.id)); go('/compare'); }}>Compare every spec</button>
      </div>
    </section>
  );
};
