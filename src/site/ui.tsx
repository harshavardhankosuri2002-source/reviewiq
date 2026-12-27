import React, { createContext, useContext, useEffect, useState } from 'react';
import { Product, Review, ReviewSentiment } from '../types';
import { ProductImage, TileImage } from '../components/ProductImage';
import { tintOf } from '../data/tints';
import { formatINR } from '../utils/currency';
import { quote } from './ask';
import { countLabel, getProduct, gone, isPublished, loved, reviewsOf, sourceLabel, theCatch, TOPICS } from './evidence';

/* ---------- navigation and shared state ---------- */
interface SiteState {
  go: (path: string) => void;
  path: string;
  saved: string[];
  toggleSaved: (id: string) => void;
  picks: string[];
  togglePick: (id: string) => void;
  setPicks: (ids: string[]) => void;
}
export const Site = createContext<SiteState>(null as unknown as SiteState);
export const useSite = () => useContext(Site);

export const Link: React.FC<React.AnchorHTMLAttributes<HTMLAnchorElement> & { to: string }> = ({ to, onClick, children, ...rest }) => {
  const { go } = useSite();
  return (
    <a
      href={to}
      onClick={e => {
        onClick?.(e);
        // Leave "open in new tab" and friends to the browser
        if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
        e.preventDefault();
        go(to);
      }}
      {...rest}
    >
      {children}
    </a>
  );
};

/* ---------- logo ---------- */
export const Mark: React.FC<{ size?: number; onDark?: boolean }> = ({ size = 38, onDark }) => {
  const green = onDark ? '#3FB68F' : '#0B5D45';
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" aria-hidden="true">
      <g fill={green}>
        <circle cx="8" cy="12" r="6" />
        <circle cx="20" cy="35" r="8" />
        <circle cx="80" cy="35" r="8" />
        <circle cx="67" cy="59" r="10" />
        <circle cx="50" cy="85" r="13.5" />
      </g>
      <circle cx="33" cy="59" r="10" fill="#E9A23B" />
      <circle cx="92" cy="12" r="4.5" fill="none" stroke={onDark ? '#F0785A' : '#A83210'} strokeWidth="3.2" />
    </svg>
  );
};

export const Logo: React.FC<{ onDark?: boolean }> = ({ onDark }) => (
  <Link to="/" className="logo" aria-label="VOX home">
    <Mark onDark={onDark} />
    <span>VOX</span>
  </Link>
);

/* ---------- dots ---------- */
export const Dot: React.FC<{ s: ReviewSentiment; size?: number }> = ({ s, size = 14 }) => (
  <span className={`dot ${s}`} style={{ width: size, height: size }} aria-hidden="true" />
);

export const Legend: React.FC = () => (
  <div className="legend">
    <span><Dot s="positive" />Positive</span>
    <span><Dot s="mixed" />Mixed</span>
    <span><Dot s="negative" />Negative</span>
  </div>
);

export const DotButtons: React.FC<{
  reviews: Review[];
  selected?: string | null;
  onSelect: (id: string) => void;
  name: string;
}> = ({ reviews, selected, onSelect, name }) => (
  <div className="dots">
    {reviews.map((r, i) => (
      <button
        key={r.id}
        type="button"
        className="dotbtn"
        aria-pressed={selected === r.id}
        aria-label={r.publication ? `${name}, ${r.publication}: ${r.sentiment}` : `${name}, review ${i + 1}: ${r.sentiment}, ${r.rating} out of 5`}
        title={r.publication}
        onClick={() => onSelect(r.id)}
      >
        <span className={`dot ${r.sentiment}`} />
      </button>
    ))}
  </div>
);

export const reviewMeta = (r: Review): string =>
  r.publication ? `${r.publication}, in VOX’s words` : sourceLabel(r.source);

/** A published review, point by point, each with its own verdict. */
export const Takes: React.FC<{ review: Review; size?: number }> = ({ review, size = 14 }) => (
  <ul className="takes">
    {review.takes!.map(t => (
      <li key={t.topic + t.text}><Dot s={t.sentiment} size={size} /><span><strong>{TOPICS[t.topic].label}.</strong> {t.text}</span></li>
    ))}
  </ul>
);
export const SourceLink: React.FC<{ review: Review; className?: string }> = ({ review, className }) => (
  <a href={review.url} target="_blank" rel="noopener noreferrer" className={className}>Read {review.publication}’s review</a>
);

/** The dark panel that shows one review at a time. */
export const Reader: React.FC<{
  reviews: Review[];
  selected: string | null;
  onSelect: (id: string) => void;
  showProduct?: boolean;
}> = ({ reviews, selected, onSelect, showProduct }) => {
  if (!reviews.length)
    return (
      <div className="reader">
        <p className="reader-text">VOX hasn’t found a trustworthy review of this yet.</p>
        <span className="muted">It won’t be scored or recommended until it does.</span>
      </div>
    );
  const i = Math.max(0, reviews.findIndex(r => r.id === selected));
  const r = reviews[i];
  const step = (d: number) => onSelect(reviews[(i + d + reviews.length) % reviews.length].id);
  return (
    <div className="reader">
      {r.takes ? (
        <div aria-live="polite">
          <p className="reader-pub"><Dot s={r.sentiment} size={28} />{r.publication}</p>
          <Takes review={r} />
        </div>
      ) : (
        <><Dot s={r.sentiment} size={40} />
        <p className={`reader-text ${r.originalText.length > 230 ? 'long' : ''}`} aria-live="polite">“{r.originalText}”</p></>
      )}
      <div className="reader-foot">
        <span className="muted">{showProduct ? `${getProduct(r.productId)?.name}. ` : ''}{r.takes ? <SourceLink review={r} /> : reviewMeta(r)}</span>
        {reviews.length > 1 && (
          <span className="pager">
            <button type="button" onClick={() => step(-1)} aria-label="Previous review"><Arrow dir="left" /></button>
            <button type="button" onClick={() => step(1)} aria-label="Next review"><Arrow dir="right" /></button>
          </span>
        )}
      </div>
    </div>
  );
};

export const Arrow: React.FC<{ dir: 'left' | 'right' }> = ({ dir }) => (
  <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
    <path d={dir === 'left' ? 'M12 4l-6 6 6 6' : 'M8 4l6 6-6 6'} />
  </svg>
);

/* ---------- product ---------- */
export const Photo: React.FC<{ product: Product; className?: string }> = ({ product, className = '' }) => (
  <div className={`photo ${className}`}><ProductImage product={product} /></div>
);

export const PickButton: React.FC<{ product: Product }> = ({ product }) => {
  const { picks, togglePick } = useSite();
  const on = picks.includes(product.id);
  return (
    <button type="button" className={`btn ${on ? 'dark' : 'line'}`} aria-pressed={on} onClick={() => togglePick(product.id)}
      aria-label={on ? `Remove ${product.name} from compare` : `Compare ${product.name}`}>
      {on ? 'Picked' : 'Compare'}
    </button>
  );
};

export const SaveButton: React.FC<{ product: Product }> = ({ product }) => {
  const { saved, toggleSaved } = useSite();
  const on = saved.includes(product.id);
  return (
    <button type="button" className="btn line" aria-pressed={on} onClick={() => toggleSaved(product.id)}>
      {on ? 'Saved' : 'Save'}
    </button>
  );
};

export const ProductRow: React.FC<{ product: Product }> = ({ product }) => {
  const [open, setOpen] = useState<string | null>(null);
  const reviews = reviewsOf(product.id);
  const r = reviews.find(x => x.id === open);
  return (
    <li className="row">
      <Link to={`/product/${product.id}`} tabIndex={-1} aria-hidden="true"><Photo product={product} /></Link>
      <div className="row-name">
        <h3><Link to={`/product/${product.id}`}>{product.name}</Link></h3>
        <span className="price">{formatINR(product.priceMSRP)}{gone(product) && <span className="muted note">{gone(product)}</span>}</span>
      </div>
      <div className="row-dots">
        <DotButtons reviews={reviews} selected={open} onSelect={id => setOpen(open === id ? null : id)} name={product.name} />
        <span>{countLabel(reviews)}</span>
      </div>
      <div className="row-short" aria-live="polite">
        {r ? (
          <>
            <p className="quote">{r.takes ? r.originalText : quote(r)}</p>
            <span className="muted">{r.takes ? <SourceLink review={r} /> : reviewMeta(r)}</span>
          </>
        ) : (
          <>
            {reviews.length ? <><p><strong>Loved:</strong> {loved(product)}</p><p><strong>The catch:</strong> {theCatch(product)}</p></> : <p className="muted">VOX won’t score this until it finds a real review.</p>}
          </>
        )}
      </div>
      <div className="row-act"><PickButton product={product} /></div>
    </li>
  );
};

/** A photo tile. Pointing at it, or tapping it, shows what reviewers loved and the catch. */
export const ProductTile: React.FC<{ product: Product }> = ({ product: p }) => {
  const [open, setOpen] = useState(false);
  const reviews = reviewsOf(p.id);
  const dots = <span className="minidots" aria-hidden="true">{reviews.map(r => <Dot key={r.id} s={r.sentiment} size={12} />)}</span>;
  return (
    <li
      className={`tile ${open ? 'open' : ''}`} style={{ background: tintOf(p.id) }}
      onPointerEnter={e => e.pointerType === 'mouse' && setOpen(true)} onPointerLeave={e => e.pointerType === 'mouse' && setOpen(false)}
      onBlur={e => !e.currentTarget.contains(e.relatedTarget) && setOpen(false)}
    >
      <button type="button" className="tile-face" aria-expanded={open} onClick={() => setOpen(true)}>
        <span className="tile-pic"><TileImage product={p} /></span>
        {gone(p) && <span className="tile-gone">{gone(p)}</span>}
        <span className="tile-text">
          <strong>{p.name.replace(/^(Apple (?!Watch)|Samsung |Google |Microsoft )/, '')}</strong>
          <span className="tile-row"><span>{formatINR(p.priceMSRP)}</span>{dots}</span>
        </span>
      </button>
      {open && (
        <div className="tile-more" onClick={e => e.target === e.currentTarget && setOpen(false)}>
          <h3><Link to={`/product/${p.id}`}>{p.name}</Link></h3>
          <span>{formatINR(p.priceMSRP)}{gone(p) && <span className="muted note">{gone(p)}</span>}</span>
          {dots}
          {reviews.length ? (
            <><span className="count">{countLabel(reviews)}</span><p><strong>Loved:</strong> {loved(p)}</p><p className="tile-catch"><strong>The catch:</strong> {theCatch(p)}</p></>
          ) : <p>VOX won’t score this until it finds a real review.</p>}
          <div className="tile-act"><Link className="btn green" to={`/product/${p.id}`}>Open</Link><PickButton product={p} /></div>
        </div>
      )}
    </li>
  );
};

/* ---------- ask box ---------- */
export const AskBox: React.FC<{ label: string; hideLabel?: boolean; placeholder: string; onAsk: (q: string) => void; id: string }> = ({ label, hideLabel, placeholder, onAsk, id }) => {
  const [q, setQ] = useState('');
  return (
    <form
      className="ask"
      role="search"
      onSubmit={e => {
        e.preventDefault();
        if (!q.trim()) return;
        onAsk(q.trim());
        setQ('');
      }}
    >
      <label htmlFor={id} className={hideLabel ? 'sr' : ''}>{label}</label>
      <div className="ask-box">
        <input id={id} type="text" value={q} onChange={e => setQ(e.target.value)} placeholder={placeholder} autoComplete="off" enterKeyHint="search" />
        <button type="submit" className="btn green">Ask</button>
      </div>
    </form>
  );
};

/* ---------- shell ---------- */
export const Header: React.FC = () => {
  const { path, picks, saved } = useSite();
  const at = (p: string) => (path.split('?')[0].startsWith(p) ? 'page' : undefined);
  return (
    <header className="top">
      <Logo />
      <nav aria-label="Main">
        <Link to="/products" aria-current={at('/product')}>Products</Link>
        <Link to="/compare" aria-current={at('/compare')}>Compare{picks.length ? ` (${picks.length})` : ''}</Link>
        <Link to="/saved" aria-current={at('/saved')}>Saved{saved.length ? ` (${saved.length})` : ''}</Link>
        <Link to="/ask" aria-current={at('/ask')}>Ask VOX</Link>
      </nav>
    </header>
  );
};

export const Footer: React.FC = () => (
  <footer className="foot">
    <div className="foot-brand">
      <Mark size={30} />
      <span>Hear what matters.</span>
    </div>
    <div className="foot-links">
      <Link to="/how-it-works">How VOX counts</Link>
      <Link to="/photo-credits">Photo credits</Link>
    </div>
    <p>Free, with no ads and no commission. Every review is real, summed up by VOX and linked. A student prototype.</p>
  </footer>
);

export const Tray: React.FC = () => {
  const { picks, setPicks, path } = useSite();
  // Ask VOX has its own bar at the bottom, and the header already shows the count
  if (!picks.length || path.startsWith('/compare') || path.startsWith('/ask')) return null;
  const names = picks.map(id => getProduct(id)?.name).filter(Boolean) as string[];
  return (
    <div className="tray" role="region" aria-label="Compare">
      <span>{names.length === 1 ? `${names[0]} picked. Add one more to compare.` : names.join(names.length === 2 ? ' and ' : ', ')}</span>
      <span className="tray-act">
        <button type="button" className="btn ghost" onClick={() => setPicks([])}>Clear</button>
        {names.length > 1 && <Link to="/compare" className="btn white">Compare</Link>}
      </span>
    </div>
  );
};

/** Moves focus to the page heading after navigation, so keyboard and screen-reader users land in the right place. */
export const usePageTitle = (title: string) => {
  useEffect(() => {
    document.title = title ? `${title} | VOX` : 'VOX | Hear what matters';
  }, [title]);
};
