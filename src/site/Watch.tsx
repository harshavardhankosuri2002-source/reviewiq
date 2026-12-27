import React from 'react';
import { Product } from '../types';
import { TileImage } from '../components/ProductImage';
import { tintOf } from '../data/tints';
import { VIDEOS, VIDEO_SLOTS, Video } from '../data/videos';

const Play: React.FC = () => (
  <span className="watch-play" aria-hidden="true"><svg width="18" height="20" viewBox="0 0 18 20"><path d="M2 0 18 10 2 20Z" fill="currentColor" /></svg></span>
);

const Words: React.FC<{ v: Video; slot: string }> = ({ v, slot }) => (
  <span className="watch-words">
    <span className="watch-slot">{slot}</span>
    <strong>{v.title}</strong>
    <span className="watch-by">{v.by}, {v.mins} min{v.hindi ? ', in Hindi' : ''}. {v.why}</span>
    {v.flag && <span className="watch-flag">{v.flag}</span>}
  </span>
);

/** Three videos on the whole product. Plain links, so nothing loads from YouTube until someone chooses to go. */
export const Watch: React.FC<{ product: Product }> = ({ product: p }) => {
  const videos = VIDEOS[p.id];
  if (!videos) return null;
  return (
    <section className="sect">
      <h2 className="h2 watch-head">Watch before you buy</h2>
      <p className="watch-note">Three videos on the whole product. They don’t count towards the dots.</p>
      <ul className="watch">
        {videos.map((v, i) => (
          <li key={v.id}>
            <a href={`https://www.youtube.com/watch?v=${v.id}`} target="_blank" rel="noopener noreferrer">
              {i === 0 ? <span className="watch-pic" style={{ background: tintOf(p.id) }}><TileImage product={p} /><Play /></span> : <Play />}
              <Words v={v} slot={VIDEO_SLOTS[i]} />
              <span className="sr">Opens YouTube in a new tab</span>
            </a>
          </li>
        ))}
      </ul>
      <p className="muted pad">VOX chose these from their titles and descriptions, and nobody paid for a place. The people who made them may earn from sponsors or shop links.</p>
    </section>
  );
};
