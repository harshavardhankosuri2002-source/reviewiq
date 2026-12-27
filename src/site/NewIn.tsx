import React, { useEffect, useRef, useState } from 'react';
import { TileImage } from '../components/ProductImage';
import { SAMPLE_PRODUCTS } from '../data/mockData';
import { NEW_IN } from '../data/spotlight';
import { tintOf } from '../data/tints';
import { formatINR } from '../utils/currency';
import { countLabel, getProduct, reviewsAbout, reviewsOf } from './evidence';
import { Dot, Link } from './ui';

const SPEED = 34; // pixels a second

const Card: React.FC<{ item: (typeof NEW_IN)[number]; copy?: boolean }> = ({ item: [id, good, bad], copy }) => {
  const p = getProduct(id)!;
  const [a, b] = [good, bad].map(([pub, topic]) => reviewsAbout(id, topic).find(r => r.publication === pub)!);
  const tab = copy ? -1 : undefined;
  return (
    <li className="fresh" style={{ background: tintOf(id) }} aria-hidden={copy || undefined}>
      <Link className="fresh-pic" to={`/product/${id}`} tabIndex={-1} aria-hidden="true"><TileImage product={p} large /></Link>
      <div className="fresh-text">
        <div>
          <p className="fresh-say">{a.originalText}</p>
          <span className="fresh-by"><Dot s={a.sentiment} size={14} /><a href={a.url} target="_blank" rel="noopener noreferrer" tabIndex={tab}>{a.publication}</a></span>
        </div>
        <div className="fresh-but">
          <p>{b.originalText}</p>
          <span className="fresh-by"><Dot s={b.sentiment} size={14} /><a href={b.url} target="_blank" rel="noopener noreferrer" tabIndex={tab}>{b.publication}</a></span>
        </div>
        <div className="fresh-foot">
          <div><h3><Link to={`/product/${id}`} tabIndex={tab}>{p.name.replace(/^(Apple (?!Watch)|Samsung )/, '')}</Link></h3><span>{formatINR(p.priceMSRP)}</span></div>
          <span>{countLabel(reviewsOf(id))}</span>
        </div>
      </div>
    </li>
  );
};

/** New products drift past. It is an ordinary scroller, so people can also swipe it, and it waits while they do. */
export const NewIn: React.FC = () => {
  const [stopped, setStopped] = useState(false);
  const box = useRef<HTMLUListElement>(null);
  const hold = useRef(false);
  const until = useRef(0);

  useEffect(() => {
    const el = box.current!;
    let raf = 0, last = 0, x = el.scrollLeft, seen = false;
    const calm = matchMedia('(prefers-reduced-motion: reduce)');
    const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; });
    io.observe(el);
    const step = (t: number) => {
      raf = requestAnimationFrame(step);
      const dt = Math.min(50, t - last); last = t;
      const half = el.scrollWidth / 2;
      if (Math.abs(el.scrollLeft - x) > 2) x = el.scrollLeft; // someone scrolled it
      if (x >= half) { x -= half; el.scrollLeft = x; }
      const still = calm.matches && !document.documentElement.hasAttribute('data-motion');
      if (stopped || hold.current || still || !seen || t < until.current) return;
      x += (SPEED * dt) / 1000;
      el.scrollLeft = x;
    };
    raf = requestAnimationFrame(step);
    return () => { cancelAnimationFrame(raf); io.disconnect(); };
  }, [stopped]);
  const wait = () => { until.current = performance.now() + 2500; };

  return (
    <section className="newin" aria-labelledby="newin">
      <div className="newin-top">
        <h2 id="newin">New in</h2>
        <div>
          <button type="button" className="btn plain" onClick={() => setStopped(s => !s)}>{stopped ? 'Play' : 'Pause'}</button>
          <Link className="btn line" to="/products">See all {SAMPLE_PRODUCTS.length} products</Link>
        </div>
      </div>
      <ul
        ref={box} className="newin-row"
        onPointerEnter={e => { if (e.pointerType === 'mouse') hold.current = true; }} onPointerLeave={() => { hold.current = false; }}
        onFocus={() => { hold.current = true; }} onBlur={() => { hold.current = false; }} onTouchStart={wait} onTouchMove={wait} onTouchEnd={wait} onWheel={wait}
      >
        {NEW_IN.map(i => <Card key={i[0]} item={i} />)}
        {NEW_IN.map(i => <Card key={`${i[0]}-again`} item={i} copy />)}
      </ul>
    </section>
  );
};
