import React, { useState } from 'react';
import { Product } from '../types';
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

/** Tall photos that would lose the product if cropped to a square. */
const WHOLE = new Set([
  'galaxy-s23-ultra', 'cmf-phone-1', 'galaxy-z-flip-6', 'nothing-phone-1', 'nothing-phone-2a', 'pixel-8', 'garmin-venu-3',
  'iphone-15-plus', 'apple-watch-series-10', 'ipad-air-11-m4', 'iphone-17', 'ipad-mini-6', 'galaxy-s26-ultra', 'iphone-18-pro',
]);

/** Products with a background-free photo in /images/stage. */
export const cutout = (id: string): string | undefined => (id in CUTOUTS ? `/images/stage/${id}.webp` : undefined);

export const hasProductPhoto = (id: string): boolean => id in CUTOUTS || Boolean(photoCredit(id));

/** For coloured tiles: the cut-out sits on the colour, a full photo fills the tile, and a drawing stands in for neither. */
export const TileImage: React.FC<{ product: Product; large?: boolean }> = ({ product: p, large }) => {
  const [failed, setFailed] = useState<string | null>(null);
  const cut = cutout(p.id);
  const photo = photoCredit(p.id)?.src;
  const src = cut || (large ? photo?.replace(/\/\d+px-/, '/960px-') : photo);
  if (!src || failed === p.id) return <span className="tile-cut"><Illustration product={p} /></span>;
  return <img src={src} alt="" loading="lazy" decoding="async" className={cut ? 'tile-cut' : 'tile-full'} onError={() => setFailed(p.id)} />;
};

/** Tries the cut-out, then the Commons photo, then draws the product. */
export const ProductImage: React.FC<{ product: Product }> = ({ product: p }) => {
  const [failed, setFailed] = useState<string | null>(null);
  const credit = photoCredit(p.id);
  const src = CUTOUTS[p.id] ? `/images/products/${CUTOUTS[p.id]}` : credit?.src;
  if (!src || failed === p.id) return <Illustration product={p} />;
  return (
    <img src={src} alt={p.name} loading="lazy" decoding="async" className={CUTOUTS[p.id] ? undefined : WHOLE.has(p.id) ? 'whole' : 'scene'} onError={() => setFailed(p.id)} />
  );
};
