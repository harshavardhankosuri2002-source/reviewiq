import React, { useEffect, useState } from 'react';
import { TileImage } from '../components/ProductImage';
import { FLATS } from '../data/flats';
import { VERSION } from '../data/prices';
import { tintOf } from '../data/tints';
import { Product, Review } from '../types';
import { formatINR } from '../utils/currency';
import { shops } from './evidence';
import { specTiles } from './specs';
import { Dot, PickButton, SaveButton } from './ui';

/** The first thing on a product page: the product, and one reviewer's line at a time. */
export const Opening: React.FC<{ product: Product; reviews: Review[] }> = ({ product: p, reviews }) => {
  // A happy reviewer's main point, and an unhappy one's main complaint, so the opening is not all praise
  const lines = reviews.flatMap(r => {
    const t = r.takes || [];
    const say = (r.sentiment !== 'positive' && (t.find(x => x.sentiment === 'negative') || t.find(x => x.sentiment === 'mixed'))) || t[0];
    return say ? [{ id: r.id, who: r.publication, text: say.text, sentiment: say.sentiment }] : [];
  });
  const [at, setAt] = useState(0);
  const [stopped, setStopped] = useState(() => matchMedia('(prefers-reduced-motion: reduce)').matches);
  const [held, setHeld] = useState(false);
  const many = lines.length > 1;
  useEffect(() => {
    if (!many || stopped || held) return;
    const t = setInterval(() => { if (!document.hidden) setAt(n => (n + 1) % lines.length); }, 5000);
    return () => clearInterval(t);
  }, [many, stopped, held, lines.length]);
  const line = lines[at];
  const priced = shops(p).some(s => s.price);
  const crop = p.category === 'Smartphones' && FLATS[p.id]?.ratio > 1.8; // a tall phone runs off the bottom, a folded one is shown whole
  return (
    <section className="opening first">
      <div className="open-stage" style={{ background: tintOf(p.id) }}>
        <div className={crop ? 'open-pic crop' : 'open-pic'}><TileImage key={p.id} product={p} large label={p.name} /></div>
        <div className="open-say" onPointerEnter={e => e.pointerType === 'mouse' && setHeld(true)} onPointerLeave={() => setHeld(false)}>
          {line ? (
            <div key={line.id} className="open-line" aria-live={stopped ? 'polite' : 'off'}>
              <p>{line.text}</p>
              <span><Dot s={line.sentiment} size={14} /><strong>{line.who}</strong></span>
            </div>
          ) : (
            <div className="open-line"><p>No trustworthy review yet.</p><span>VOX won’t recommend this until it finds one.</span></div>
          )}
          {many && (
            <button type="button" className="open-stop" onClick={() => setStopped(x => !x)} aria-label={stopped ? 'Play the reviews' : 'Pause the reviews'}>
              <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true" fill="currentColor">{stopped ? <path d="M2 1l11 6-11 6z" /> : <path d="M2 1h3.5v12H2zM8.500 1H12v12H8.500z" />}</svg>
            </button>
          )}
        </div>
      </div>
      <div className="open-foot">
        <h1 className="h1">{p.name}</h1>
        <div className="acts">
          <span className="open-price">{priced ? 'From ' : 'About '}{formatINR(p.priceMSRP)}</span>
          <button type="button" className="btn green" onClick={() => document.getElementById('prices')?.scrollIntoView({ behavior: 'smooth', block: 'center' })}>{priced ? 'See prices' : 'Check prices'}</button>
          <PickButton product={p} /><SaveButton product={p} />
        </div>
      </div>
    </section>
  );
};

const rupees = (n: number) => `₹${n.toLocaleString('en-IN')}`;

/** The same product at the maker's own store, Amazon and Flipkart. */
export const Prices: React.FC<{ product: Product }> = ({ product: p }) => {
  const list = shops(p);
  const known = list.filter(s => s.price).length;
  const best = list.find(s => s.best);
  return (
    <section className="prices" id="prices" aria-label="Prices">
      <ul>
        {list.map(s => (
          <li key={s.name} className={s.best ? 'best' : undefined}>
            <div>
              <h2>{s.name}</h2>
              {s.price ? <span className="shop-price">{s.price}</span> : <span className="shop-none">{s.missing}</span>}
              <span className="shop-note">{[s.best ? (s.only ? '' : known === 3 ? 'Lowest of the three' : 'Lower of the two') : best && s.price ? `${rupees(s.more)} more than ${best.name}` : s.tie ? 'Same price elsewhere' : '', s.only].filter(Boolean).join('. ')}</span>
              {s.seen && <span className="shop-note">Seen {s.seen}</span>}
            </div>
            {s.url && <a className={s.best ? 'btn green' : 'btn line'} href={s.url} target="_blank" rel="noopener noreferrer" aria-label={`${s.price ? 'Visit' : 'Check'} ${s.name}, opens a new tab`}>{s.price ? 'Visit' : 'Check'}</a>}
          </li>
        ))}
      </ul>
      <p className="muted">{known ? `${VERSION[p.id] ? `${VERSION[p.id]}, new` : 'New'}, before bank and exchange offers. Prices change often, so check the shop.` : `${formatINR(p.priceMSRP)} is a ${p.handTyped ? 'rough guide' : 'launch or starting price'}, not a live price.`} VOX earns nothing from these links.</p>
    </section>
  );
};

/** Specs as tiles, biggest number first. */
export const SpecTiles: React.FC<{ product: Product }> = ({ product: p }) => {
  const ORDER = ['battery', 'charging', 'weight', 'display', 'camera', 'chipset'];
  const rank = (k: string) => (ORDER.includes(k) ? ORDER.indexOf(k) : ORDER.length);
  const [first, ...more] = p.variants;
  const tiles = specTiles(p.specsSummary).sort((a, b) => rank(a.key) - rank(b.key));
  if (first && first !== 'One version')
    tiles.push(/^\d+(?:GB|TB|mm)$/.test(first) ? { key: 'versions', label: 'Versions', big: first, rest: more.length ? `Also ${more.join(', ')}` : '', number: true } : { key: 'versions', label: 'Versions', big: '', rest: p.variants.join(', '), number: false });
  tiles.push({ key: 'released', label: 'Released', big: String(p.releaseYear), rest: '', number: true });
  return (
    <dl className="spec-tiles">
      {tiles.map(t => (
        <div key={t.key} className={t.rest.length > 60 ? 'wide' : undefined} style={t.key === 'battery' || t.key === 'display' ? { background: tintOf(p.id) } : undefined}>
          <dt>{t.label}</dt>
          <dd>{t.big && <strong className={t.number ? 'num' : undefined}>{t.big}</strong>}{t.rest && <span className={t.big ? undefined : 'alone'}>{t.rest}</span>}</dd>
        </div>
      ))}
    </dl>
  );
};
