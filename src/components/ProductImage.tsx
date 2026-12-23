import React, { useState } from 'react';
import { Product } from '../types';

/**
 * Photos checked by eye against the product they are attached to.
 * Anything not listed here gets a neutral drawing instead of a photo of a different product.
 */
const CHECKED_PHOTOS: Record<string, string> = {
  'garmin-instinct-2x-solar': 'garmin-fenix-8.png', // the file name is wrong, the watch is an Instinct 2X
};
[
  'iphone-16-pro-max', 'iphone-16', 'iphone-15', 'iphone-se-3', 'galaxy-s24-ultra', 'galaxy-s24',
  'galaxy-s23-fe', 'galaxy-a55', 'pixel-9-pro-xl', 'pixel-9', 'oneplus-12', 'oneplus-12r',
  'oneplus-nord-4', 'xiaomi-14', 'redmi-note-13-pro-plus', 'moto-edge-50-pro', 'moto-razr-50-ultra',
  'realme-gt-6', 'vivo-x100-pro', 'sony-wh1000xm5', 'airpods-max', 'macbook-pro-16',
  'galaxy-watch-ultra', 'ipad-pro-13-m4', 'galaxy-tab-s9-ultra',
].forEach(id => {
  CHECKED_PHOTOS[id] = `${id}.png`;
});

export const hasProductPhoto = (productId: string): boolean => productId in CHECKED_PHOTOS;

const isEarbuds = (p: Product) => /buds|airpods pro|wf-|true wireless|nothing ear/i.test(p.name);

const Drawing: React.FC<{ product: Product }> = ({ product }) => {
  const line = { fill: '#F3F6F4', stroke: '#35413B', strokeWidth: 2.5, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const };
  const soft = { ...line, fill: '#DCE5E0' };
  const n = product.name;
  if (product.category === 'Laptops')
    return (<><rect x="24" y="28" width="72" height="48" rx="4" {...line} /><rect x="30" y="34" width="60" height="36" rx="1" fill="#DCE5E0" /><path d="M12 82h96l-6 9H18z" {...line} /></>);
  if (product.category === 'Tablets')
    return (<><rect x="28" y="14" width="64" height="92" rx="7" {...line} /><rect x="34" y="20" width="52" height="80" rx="2" fill="#DCE5E0" /></>);
  if (product.category === 'Wearables')
    return /apple watch/i.test(n)
      ? (<><path d="M44 36l4-26h24l4 26M44 84l4 26h24l4-26" {...soft} /><rect x="36" y="33" width="48" height="54" rx="14" {...line} /><path d="M88 52v12" {...line} /></>)
      : (<><path d="M44 38l4-28h24l4 28M44 82l4 28h24l4-28" {...soft} /><circle cx="60" cy="60" r="28" {...line} /><path d="M60 44v16l10 7" {...line} fill="none" /></>);
  if (product.category === 'Headphones')
    return isEarbuds(product)
      ? (<><path d="M30 30a13 13 0 0 1 24 7c0 7-6 10-6 16v31a5 5 0 0 1-10 0V54c-8-2-13-15-8-24z" {...line} /><path d="M90 30a13 13 0 0 0-24 7c0 7 6 10 6 16v31a5 5 0 0 0 10 0V54c8-2 13-15 8-24z" {...line} /></>)
      : (<><path d="M26 70V58a34 34 0 0 1 68 0v12" {...line} fill="none" /><rect x="18" y="62" width="20" height="36" rx="9" {...line} /><rect x="82" y="62" width="20" height="36" rx="9" {...line} /></>);
  if (/fold|open/i.test(n))
    return (<><rect x="20" y="22" width="40" height="76" rx="5" {...line} /><rect x="60" y="22" width="40" height="76" rx="5" {...soft} /></>);
  if (/flip|razr/i.test(n))
    return (<><rect x="38" y="12" width="44" height="47" rx="7" {...line} /><rect x="38" y="61" width="44" height="47" rx="7" {...soft} /></>);
  return (<><rect x="37" y="10" width="46" height="100" rx="9" {...line} /><rect x="42" y="16" width="36" height="88" rx="4" fill="#DCE5E0" /><circle cx="60" cy="22" r="2" fill="#35413B" /></>);
};

interface ProductImageProps {
  product: Product;
  className?: string;
  style?: React.CSSProperties;
}

export const ProductImage: React.FC<ProductImageProps> = ({ product, className = '', style }) => {
  const [failedId, setFailedId] = useState<string | null>(null);
  const file = CHECKED_PHOTOS[product.id];
  if (file && failedId !== product.id) {
    return (
      <img
        src={`/images/products/${file}`}
        alt={product.name}
        loading="lazy"
        decoding="async"
        onError={() => setFailedId(product.id)}
        className={className}
        style={style}
      />
    );
  }
  return (
    <svg viewBox="0 0 120 120" width="144" height="144" role="img" aria-label={`${product.name} (drawing, no photo yet)`} className={className}>
      <Drawing product={product} />
    </svg>
  );
};
