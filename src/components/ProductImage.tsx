import React, { useId, useLayoutEffect, useRef, useState } from 'react';
import { Product } from '../types';
import { FLATS, straighten } from '../data/flats';
import { OUTLINES } from '../data/outlines';
import { photoCredit } from '../data/photos';
import { Illustration } from './Illustration';

/** Cut-out photos in /images/products, checked by eye against the product they are attached to. */
const CUTOUTS: Record<string, string> = {
  'garmin-instinct-2x-solar': 'garmin-fenix-8.png', // the file name is wrong, the watch is an Instinct 2X
};
[
  'iphone-16-pro-max', 'iphone-16', 'iphone-15', 'iphone-se-3', 'galaxy-s24-ultra', 'galaxy-s24',
  'galaxy-s23-fe', 'galaxy-a55', 'pixel-9-pro-xl', 'pixel-9', 'oneplus-12', 'oneplus-12r',
  'oneplus-nord-4', 'xiaomi-14', 'redmi-note-13-pro-plus', 'moto-edge-50-pro', 'moto-razr-50-ultra',
  'realme-gt-6', 'vivo-x100-pro', 'sony-wh1000xm5', 'airpods-max', 'macbook-pro-16',
  'galaxy-watch-ultra', 'ipad-pro-13-m4', 'galaxy-tab-s9-ultra',
].forEach(id => {
  CUTOUTS[id] = `${id}.png`;
});

/** Products with a background-free photo in /images/stage. */
export const cutout = (id: string): string | undefined => (id in CUTOUTS ? `/images/stage/${id}.webp` : undefined);

export const hasProductPhoto = (id: string): boolean => id in CUTOUTS || Boolean(photoCredit(id));

/** The product alone: the photo is cut along its traced outline and trimmed to it. */
const Traced: React.FC<{ id: string; src: string; label?: string; onFail: () => void }> = ({ id, src, label, onFail }) => {
  const o = OUTLINES[id];
  const clip = useId();
  return (
    <svg className="tile-cut" viewBox={o.box} style={o.blend ? { mixBlendMode: 'multiply', filter: 'brightness(1.08)' } : undefined} role={label ? 'img' : undefined} aria-label={label} aria-hidden={label ? undefined : true}>
      {o.path && <clipPath id={clip}><path d={o.path} /></clipPath>}
      <image href={src} width="500" height={o.h} clipPath={o.path ? `url(#${CSS.escape(clip)})` : undefined} onError={onFail} />
      {o.screen && <polygon points={o.screen} fill="#101319" />}
    </svg>
  );
};

/** Phones and tablets, straightened. */
const Straight: React.FC<{ id: string; src: string; label?: string; onFail: () => void }> = ({ id, src, label, onFail }) => {
  const t = FLATS[id];
  const box = useRef<HTMLSpanElement>(null);
  const [w, setW] = useState(0);
  const [ready, setReady] = useState(false);
  useLayoutEffect(() => {
    const el = box.current!;
    const fit = () => {
      const s = getComputedStyle(el);
      const W = el.clientWidth - parseFloat(s.paddingLeft) - parseFloat(s.paddingRight), H = el.clientHeight - parseFloat(s.paddingTop) - parseFloat(s.paddingBottom);
      setW(Math.max(0, Math.min(W, H / t.ratio)));
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    return () => ro.disconnect();
  }, [t]);
  return (
    <span ref={box} className="tile-cut flat">
      {w > 0 && (
        <span className={t.rim ? 'flat-face rim' : 'flat-face'} style={{ width: w, height: w * t.ratio, borderRadius: w * t.round, clipPath: t.rim ? undefined : `inset(${w * 0.013}px round ${w * t.round}px)`, opacity: ready ? 1 : 0, transition: 'opacity .25s', '--rim': `${Math.max(1, w * 0.012)}px` } as React.CSSProperties}>
          <img src={src} alt={label || ''} decoding="async" style={{ height: t.h, transform: straighten(t.corners, w, w * t.ratio) }} ref={el => { if (el?.complete && el.naturalWidth) setReady(true); }} onLoad={() => setReady(true)} onError={onFail} />
        </span>
      )}
    </span>
  );
};

/** For coloured tiles: a cut-out photo, or the product straightened or traced out of its photo, or a drawing. */
export const TileImage: React.FC<{ product: Product; large?: boolean; label?: string }> = ({ product: p, large, label }) => {
  const [failed, setFailed] = useState<string | null>(null);
  const cut = cutout(p.id);
  const photo = photoCredit(p.id)?.src;
  if (failed === p.id || !(cut || photo)) return <span className="tile-cut"><Illustration product={p} /></span>;
  if (cut) return <img src={cut} alt={label || ''} loading="lazy" decoding="async" className="tile-cut" style={p.id === 'garmin-instinct-2x-solar' ? { mixBlendMode: 'multiply' } : undefined} onError={() => setFailed(p.id)} />;
  const src = large ? photo!.replace(/\/\d+px-/, '/960px-') : photo!;
  if (FLATS[p.id]) return <Straight id={p.id} src={src} label={label} onFail={() => setFailed(p.id)} />;
  if (OUTLINES[p.id]) return <Traced id={p.id} src={src} label={label} onFail={() => setFailed(p.id)} />;
  return <img src={src} alt={label || ''} loading="lazy" decoding="async" className="tile-full" onError={() => setFailed(p.id)} />;
};

/** The same picture on a plain white box. */
export const ProductImage: React.FC<{ product: Product }> = ({ product }) => <TileImage product={product} label={product.name} />;
