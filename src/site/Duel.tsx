import React, { useState } from 'react';
import { DUELS } from '../data/duels';
import { countLabel, getProduct, reviewsAbout, reviewsOf } from './evidence';
import { Dot, Link, SourceLink } from './ui';

/** One question, two real answers, and which one applies to you. */
export const Duel: React.FC = () => {
  const [at, setAt] = useState(0);
  const d = DUELS[at];
  const p = getProduct(d.id)!;
  const about = reviewsAbout(d.id, d.topic);
  const sides = [d.yes, d.no].map(name => about.find(r => r.publication === name)!);
  return (
    <section className="band duel" aria-labelledby="duel">
      <div className="duel-top">
        <h2 className="h2" id="duel">Ask two experts, get two answers.</h2>
        <div className="duel-tabs" role="group" aria-label="Pick an example">
          {DUELS.map((x, i) => <button key={x.id} type="button" aria-pressed={i === at} onClick={() => setAt(i)}>{x.tab}</button>)}
        </div>
      </div>
      <div className="duel-body" key={d.id} aria-live="polite">
        <p className="duel-q">{d.question}</p>
        <div className="duel-pic" style={{ '--tint': d.tint } as React.CSSProperties}>
          <Link to={`/product/${d.id}`} aria-label={p.name}><img src={`/images/stage/${d.id}.webp`} alt="" loading="lazy" /></Link>
        </div>
        {sides.map((r, i) => (
          <figure key={r.id} className={i ? 'no' : 'yes'}>
            <Dot s={r.sentiment} size={26} />
            <p className="says">{r.originalText}</p>
            <figcaption><SourceLink review={r} /></figcaption>
          </figure>
        ))}
        <div className="duel-end">
          <p><strong>So who’s right?</strong> {d.advice}</p>
          <p className="muted">{countLabel(reviewsOf(d.id))} overall. A star rating would have hidden this. <Link to={`/product/${d.id}`}>See all {reviewsOf(d.id).length} reviews</Link></p>
        </div>
      </div>
    </section>
  );
};
