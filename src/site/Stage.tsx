import React, { useEffect, useRef, useState } from 'react';
import { photoCredit } from '../data/photos';
import { formatINR } from '../utils/currency';
import { countLabel, getProduct, reviewsOf } from './evidence';
import { Dot, Link } from './ui';

/** Newest first, phones most of the time, and only things people can still buy new as far as VOX knows. */
const SLIDES: { id: string; tint: string; clip?: boolean }[] = [
  { id: 'iphone-18-pro', tint: '#C9D6E4', clip: true },
  { id: 'galaxy-s24-ultra', tint: '#BFCBC6' },
  { id: 'iphone-16-pro-max', tint: '#EBCDB2' },
  { id: 'airpods-max', tint: '#D3CDDD' },
  { id: 'iphone-15', tint: '#B5DCE8' },
  { id: 'macbook-pro-16', tint: '#CBD0D3' },
];
const HOLD = 2000;
const SLIDE = 700;

/**
 * The home page banner. It moves left to right, and stops whenever someone is typing or pointing at it.
 * With animations turned off on the device, products fade instead of sliding (see index.css).
 */
export const Stage: React.FC<{ paused: boolean }> = ({ paused }) => {
  const [slides, setSlides] = useState(SLIDES);
  const [at, setAt] = useState(0);
  const [was, setWas] = useState(-1);
  const [ready, setReady] = useState(false);
  const [stopped, setStopped] = useState(false);
  const [held, setHeld] = useState(false);
  const [seen, setSeen] = useState(true);
  const box = useRef<HTMLDivElement>(null);
  const show = (i: number) => { if (i !== at) { setWas(at); setAt(i); } };

  // The first picture loads alone, so the page isn't slowed by the rest
  useEffect(() => { const t = setTimeout(() => setReady(true), 600); return () => clearTimeout(t); }, []);
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setSeen(e.isIntersecting), { threshold: 0.3 });
    io.observe(box.current!);
    return () => io.disconnect();
  }, []);
  useEffect(() => {
    if (stopped || held || paused || !seen || !ready) return;
    const next = (at + 1) % slides.length;
    let t = 0;
    const go = () => {
      const img = box.current?.querySelectorAll('.slide')[next]?.querySelector('img');
      // Never swipe to an empty space: wait for the picture, and for the tab to be looked at
      if (document.hidden || !img?.complete || !img.naturalWidth) t = window.setTimeout(go, 300);
      else show(next);
    };
    t = window.setTimeout(go, HOLD + SLIDE);
    return () => clearTimeout(t);
  });

  return (
    <div
      ref={box} className="stage" data-stopped={stopped || undefined} role="group" aria-roledescription="carousel" aria-label="Products on VOX"
      onPointerEnter={e => e.pointerType === 'mouse' && setHeld(true)} onPointerLeave={() => setHeld(false)}
      onFocus={e => e.target.matches(':focus-visible') && setHeld(true)} onBlur={() => setHeld(false)}
    >
      {slides.map((s, i) => {
        const p = getProduct(s.id)!;
        const now = i === at;
        const src = s.clip ? photoCredit(s.id)!.src.replace(/\/\d+px-/, '/960px-') : `/images/stage/${s.id}.webp`;
        return (
          <div key={s.id} className={`slide ${now ? 'now' : i === was ? 'was' : ''}`} aria-hidden={!now} style={{ '--tint': s.tint } as React.CSSProperties}>
            <Link to={`/product/${s.id}`} tabIndex={now ? undefined : -1}>
              <span className="pic">
                {(ready || i === 0) && (
                  <img src={src} alt="" className={s.clip ? 'clip' : undefined} draggable={false}
                    onError={() => { setSlides(l => l.filter(x => x.id !== s.id)); setAt(0); setWas(-1); }} />
                )}
              </span>
              <span className="glass">
                <strong>{p.name}</strong>
                <span className="glass-row">
                  <span>{formatINR(p.priceMSRP)}</span>
                  <span className="minidots" aria-hidden="true">{reviewsOf(p.id).map(r => <Dot key={r.id} s={r.sentiment} size={12} />)}</span>
                  <span>{countLabel(reviewsOf(p.id))}</span>
                </span>
              </span>
            </Link>
          </div>
        );
      })}
      <div className="stage-nav">
        {slides.map((s, i) => (
          <button key={s.id} type="button" aria-label={`Show ${getProduct(s.id)!.name}`} aria-current={i === at || undefined} onClick={() => show(i)}><i /></button>
        ))}
        <button type="button" className="stop" aria-label={stopped ? 'Play the slideshow' : 'Pause the slideshow'} onClick={() => setStopped(x => !x)}>
          <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true" fill="currentColor">{stopped ? <path d="M2 1l11 6-11 6z" /> : <path d="M2 1h3.5v12H2zM8.500 1H12v12H8.500z" />}</svg>
        </button>
      </div>
    </div>
  );
};
