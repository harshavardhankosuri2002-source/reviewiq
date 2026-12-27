import React, { useEffect, useRef, useState } from 'react';
import { Review } from '../types';
import { TOPICS, Topic } from './evidence';
import { Arrow, Dot, SourceLink } from './ui';

/** Every reviewer of one product: pick a name, read their points. It moves on by itself until someone takes over. */
export const Voices: React.FC<{ reviews: Review[]; selected: string | null; onSelect: (id: string) => void; tint: string }> = ({ reviews, selected, onSelect, tint }) => {
  const [auto, setAuto] = useState(true);
  const [held, setHeld] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const i = Math.max(0, reviews.findIndex(r => r.id === selected));
  const r = reviews[i];

  useEffect(() => {
    if (!auto || held || reviews.length < 2) return;
    const t = setTimeout(() => {
      const b = box.current?.getBoundingClientRect();
      if (!document.hidden && b && b.bottom > 120 && b.top < innerHeight - 120) onSelect(reviews[(i + 1) % reviews.length].id);
    }, 5000);
    return () => clearTimeout(t);
  });

  if (!r)
    return (
      <div className="voices empty-voice" style={{ background: tint }}>
        <p className="voice-say">VOX hasn’t found a trustworthy review of this yet.</p>
        <p>It won’t be scored or recommended until it does.</p>
      </div>
    );
  const pick = (id: string) => { setAuto(false); onSelect(id); };
  const step = (d: number) => pick(reviews[(i + d + reviews.length) % reviews.length].id);
  const [first, ...rest] = r.takes || [];
  return (
    <div
      ref={box} className="voices" style={{ '--tint': tint } as React.CSSProperties}
      onPointerEnter={e => e.pointerType === 'mouse' && setHeld(true)} onPointerLeave={() => setHeld(false)}
      onFocus={e => e.target.matches(':focus-visible') && setHeld(true)} onBlur={() => setHeld(false)}
    >
      <div className="voice-names" role="group" aria-label="Reviewers">
        {reviews.map((x, n) => (
          <button key={x.id} type="button" aria-pressed={n === i} onClick={() => pick(x.id)}><Dot s={x.sentiment} size={14} />{x.publication}</button>
        ))}
      </div>
      <div className={`voice-pane ${i === 0 ? 'top' : ''} ${i === reviews.length - 1 ? 'last' : ''}`}>
        <div key={r.id} className="voice-in" aria-live={auto ? 'off' : 'polite'}>
          <p className="voice-say">{first ? first.text : r.originalText}</p>
          {first && <p className="voice-point"><Dot s={first.sentiment} size={14} /><strong>{TOPICS[first.topic as Topic].label}</strong></p>}
          {rest.map(t => <p key={t.topic + t.text} className="voice-point"><Dot s={t.sentiment} size={14} /><span><strong>{TOPICS[t.topic as Topic].label}.</strong> {t.text}</span></p>)}
        </div>
        <div className="voice-foot">
          <SourceLink review={r} />
          {reviews.length > 1 && (
            <span>
              <button type="button" onClick={() => step(-1)} aria-label="Previous reviewer"><Arrow dir="left" /></button>
              <button type="button" onClick={() => step(1)} aria-label="Next reviewer"><Arrow dir="right" /></button>
            </span>
          )}
        </div>
      </div>
    </div>
  );
};
