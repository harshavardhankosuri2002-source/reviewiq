import React, { useEffect, useRef, useState } from 'react';
import { TileImage } from '../components/ProductImage';
import { SAMPLE_PRODUCTS } from '../data/mockData';
import { tintOf } from '../data/tints';
import { formatINR } from '../utils/currency';
import { CATEGORIES, categoryLabel, countLabel, getProduct, loved, reviewsOf, theCatch } from './evidence';
import { Dot, Link } from './ui';

/** The product that stands for each type: still sold new, well reviewed, with a good photo. */
export const FRONT: Record<string, string> = {
  Smartphones: 'iphone-16-pro-max', Laptops: 'macbook-neo', Wearables: 'apple-watch-series-11', Tablets: 'ipad-pro-13-m4', Headphones: 'sony-wh1000xm5',
};
const TINT: Record<string, string> = { Smartphones: '#D3D8F4' };
const HOLD = 4000;

/** Browse by type. It moves on by itself until someone points at it or picks a type. */
export const Browse: React.FC = () => {
  const [at, setAt] = useState(0);
  const [picked, setPicked] = useState(false);
  const [held, setHeld] = useState(false);
  const [seen, setSeen] = useState(false);
  const box = useRef<HTMLElement>(null);
  const c = CATEGORIES[at];
  const p = getProduct(FRONT[c])!;
  const all = reviewsOf(p.id);

  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setSeen(e.isIntersecting), { threshold: 0.4 });
    io.observe(box.current!);
    return () => io.disconnect();
  }, []);
  useEffect(() => {
    if (picked || held || !seen) return;
    const t = setTimeout(() => { if (!document.hidden) setAt(i => (i + 1) % CATEGORIES.length); }, HOLD);
    return () => clearTimeout(t);
  }, [at, picked, held, seen]);

  return (
    <section
      ref={box} className="browse" aria-label="Browse by type"
      onPointerEnter={e => e.pointerType === 'mouse' && setHeld(true)} onPointerLeave={() => setHeld(false)}
      onFocus={e => e.target.matches(':focus-visible') && setHeld(true)} onBlur={() => setHeld(false)}
    >
      <div className="browse-names">
        {CATEGORIES.map((x, i) => <button key={x} type="button" aria-pressed={i === at} onClick={() => { setAt(i); setPicked(true); }}>{categoryLabel(x)}</button>)}
      </div>
      <div className="browse-card" style={{ background: TINT[c] || tintOf(p.id) }}>
        <Link key={p.id} className="browse-pic browse-in" to={`/product/${p.id}`} tabIndex={-1} aria-hidden="true"><TileImage product={p} large /></Link>
        <div className="browse-text">
          <h3><Link to={`/product/${p.id}`}>{p.name.replace(/^Apple (?!Watch)/, '')}</Link></h3>
          <span className="price">{formatINR(p.priceMSRP)}</span>
          <span className="minidots" aria-hidden="true">{all.map(r => <Dot key={r.id} s={r.sentiment} size={14} />)}</span>
          <span>{countLabel(all)}</span>
          <p><strong>Loved:</strong> {loved(p)}</p>
          <p><strong>The catch:</strong> {theCatch(p)}</p>
          <Link className="btn line" to={`/products?category=${c}`}>See all {SAMPLE_PRODUCTS.filter(x => x.category === c).length} {categoryLabel(c).toLowerCase()}</Link>
        </div>
      </div>
    </section>
  );
};
