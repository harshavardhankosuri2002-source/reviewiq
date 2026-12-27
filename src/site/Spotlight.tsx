import React, { useEffect, useRef, useState } from 'react';
import { DRIFT, DRIFT_TINT, SPOTLIGHT } from '../data/spotlight';
import { countLabel, getProduct, reviewsAbout, reviewsOf } from './evidence';
import { Dot, Link } from './ui';

const HOLD = 5000;
const KEY = 'vox-motion';
const point = (id: string, publication: string, topic: Parameters<typeof reviewsAbout>[1]) => reviewsAbout(id, topic).find(r => r.publication === publication)!;

/** Faint rows of real reviews behind the headline. Only decoration, so screen readers and the mouse skip it. */
export const Drift: React.FC = () => {
  const [ready, setReady] = useState(false);
  // The first screen loads without waiting for these photos
  useEffect(() => { const t = setTimeout(() => setReady(true), 500); return () => clearTimeout(t); }, []);
  return (
    <div className={`drift ${ready ? 'in' : ''}`} aria-hidden="true">
      {ready && DRIFT.map((row, i) => (
        <div className="drift-row" key={i}>
          {[...row, ...row].map(([id, pub, topic], j) => {
            const r = point(id, pub, topic);
            return (
              <div className="drift-card" key={j}>
                <span style={{ background: DRIFT_TINT[id] }}><img src={`/images/stage/${id}.webp`} alt="" /></span>
                <div><p>{r.originalText}</p><small><Dot s={r.sentiment} size={12} />{pub}</small></div>
              </div>
            );
          })}
        </div>
      ))}
    </div>
  );
};

/** For people whose computer has animations off: still by default, and they can choose to start it. */
export const MotionButton: React.FC = () => {
  const [off] = useState(() => matchMedia('(prefers-reduced-motion: reduce)').matches);
  const [on, setOn] = useState(() => { try { return localStorage.getItem(KEY) === 'on'; } catch { return false; } });
  useEffect(() => {
    document.documentElement.toggleAttribute('data-motion', off && on);
    try { localStorage.setItem(KEY, on ? 'on' : 'off'); } catch { /* private window */ }
  }, [off, on]);
  return off ? <button type="button" className="motion" onClick={() => setOn(x => !x)}>{on ? 'Stop movement' : 'Play movement'}</button> : null;
};

/** One product in the middle, four reviewers around it. */
export const Spotlight: React.FC = () => {
  const [at, setAt] = useState(0);
  const [stopped, setStopped] = useState(false);
  const [held, setHeld] = useState(false);
  const [seen, setSeen] = useState(false);
  const [near, setNear] = useState(false);
  const box = useRef<HTMLElement>(null);
  const s = SPOTLIGHT[at];
  const all = reviewsOf(s.id);

  useEffect(() => {
    const a = new IntersectionObserver(([e]) => setSeen(e.isIntersecting), { threshold: 0.35 });
    const b = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setNear(true); SPOTLIGHT.forEach(x => { new Image().src = `/images/stage/${x.id}.webp`; }); } }, { rootMargin: '500px' });
    a.observe(box.current!); b.observe(box.current!);
    return () => { a.disconnect(); b.disconnect(); };
  }, []);
  useEffect(() => {
    if (stopped || held || !seen) return;
    const t = setInterval(() => { if (!document.hidden) setAt(i => (i + 1) % SPOTLIGHT.length); }, HOLD);
    return () => clearInterval(t);
  }, [stopped, held, seen, at]);

  return (
    <section
      ref={box} className="spot" style={{ background: s.tint }} aria-label="What reviewers say"
      onPointerOver={e => setHeld(e.pointerType === 'mouse' && Boolean((e.target as Element).closest('.say, .spot-tabs')))} onPointerLeave={() => setHeld(false)}
      onFocus={e => e.target.matches(':focus-visible') && setHeld(true)} onBlur={() => setHeld(false)}
    >
      <div className="spot-in">
        <h2>{s.name}</h2>
        <p className="spot-count">{countLabel(all)}. <Link to={`/product/${s.id}`}>See all {all.length} reviews</Link></p>
        <div className="spot-body" key={s.id}>
          <Link className="spot-pic" to={`/product/${s.id}`} aria-label={getProduct(s.id)!.name}>{near && <img src={`/images/stage/${s.id}.webp`} alt="" />}</Link>
          {s.points.map(([pub, topic], i) => {
            const r = point(s.id, pub, topic);
            return (
              <div key={pub} className={`say say${i + 1}`}>
                <p>{r.originalText}</p>
                <span><Dot s={r.sentiment} size={14} /><a href={r.url} target="_blank" rel="noopener noreferrer" aria-label={`Read the ${pub} review`}>{pub}</a></span>
              </div>
            );
          })}
        </div>
        <div className="spot-tabs">
          {SPOTLIGHT.map((x, i) => <button key={x.id} type="button" aria-pressed={i === at} onClick={() => setAt(i)}>{x.name}</button>)}
          <button type="button" className="spot-stop" aria-label={stopped ? 'Play' : 'Pause'} onClick={() => setStopped(x => !x)}>
            <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true" fill="currentColor">{stopped ? <path d="M2 1l11 6-11 6z" /> : <path d="M2 1h3.5v12H2zM8.500 1H12v12H8.500z" />}</svg>
          </button>
        </div>
      </div>
    </section>
  );
};
