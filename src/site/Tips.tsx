import React, { useState } from 'react';
import { Product } from '../types';
import { tintOf } from '../data/tints';
import { Step, tipsFor } from '../data/tips';

const ICONS: Record<string, string> = {
  Attachment: 'M21 11.500 12.500 20a5.500 5.500 0 0 1-7.800-7.800l8.500-8.500a3.700 3.700 0 0 1 5.200 5.200l-8.500 8.500a1.800 1.800 0 0 1-2.600-2.600l7.800-7.800',
  Done: 'M4 12.500 9.500 18 20 6.500',
  Controls: 'M4 7h9M17 7h3M4 17h3M11 17h9M15 4.500v5M9 14.500v5',
};
const Bars: React.FC<{ n: number }> = ({ n }) => <>{Array.from({ length: n }, (_, i) => <i key={i} className="scr-bar" />)}</>;

/** The screen for one step. Only the thing to press is named, everything else is a grey shape. */
const Screen: React.FC<{ s: Step; at: number }> = ({ s, at }) => {
  const above = s.tap === 'Your name' ? 0 : 1 + (at % 3);
  return (
    <div className="phone" aria-hidden="true">
      {s.kind === 'side' && <span className="phone-side"><b>3×</b></span>}
      <div className="scr" key={at}>
        <span className="scr-top" />
        {s.kind !== 'app' && <span className="scr-title">{s.on}</span>}
        {s.kind === 'app' && <div className="scr-apps">{Array.from({ length: 12 }, (_, i) => i === 5 ? <span key={i} className="hit"><i /><b>{s.tap}</b></span> : <span key={i}><i /></span>)}</div>}
        {s.kind === 'row' && <><Bars n={above} /><span className="scr-row hit">{s.tap}<svg width="8" height="14" viewBox="0 0 8 14"><path d="m1 1 6 6-6 6" fill="none" stroke="currentColor" strokeWidth="2" /></svg></span><Bars n={4 - above} /></>}
        {s.kind === 'switch' && <><span className="scr-row hit">{s.tap}<em /></span><Bars n={3} /></>}
        {s.kind === 'button' && <><Bars n={3} /><span className="scr-btn hit">{s.tap}</span></>}
        {s.kind === 'icon' && <><Bars n={3} /><span className="scr-icon hit"><svg width="30" height="30" viewBox="0 0 24 24"><path d={ICONS[s.tap]} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg></span><b className="scr-name">{s.tap}</b></>}
        {s.kind === 'side' && <><Bars n={4} /></>}
        {s.kind === 'swipe' && <span className="scr-swipe hit"><svg width="34" height="96" viewBox="0 0 34 96"><path d="M17 3v86M4 76l13 14 13-14" fill="none" stroke="currentColor" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" /></svg></span>}
        {s.kind === 'page' && <span className="scr-page"><i /><i /><i /><i /></span>}
      </div>
    </div>
  );
};

/** One tip at a time, with every tap from start to finish. */
export const Tips: React.FC<{ product: Product }> = ({ product: p }) => {
  const tips = tipsFor(p.id);
  const [which, setWhich] = useState(0);
  const [at, setAt] = useState(0);
  if (!tips.length) return null;
  const tip = tips[which], s = tip.steps[at], last = at === tip.steps.length - 1;
  const show = (i: number) => { setWhich((i + tips.length) % tips.length); setAt(0); };
  return (
    <section className="sect tips">
      <h2 className="h2 watch-head">Did you know it can do this?</h2>
      <p className="watch-note">Pick a moment, then follow it one tap at a time.</p>
      <div className="tip-picks" role="group" aria-label="Moments">
        {tips.map((t, i) => <button key={t.id} type="button" aria-pressed={i === which} onClick={() => show(i)}>{t.when}</button>)}
      </div>
      <div className="tip">
        <div className="tip-show">
          <div className="tip-stage" style={{ background: tintOf(p.id) }}>
            <Screen s={s} at={at} />
          </div>
          <div className="tip-move">
            <button type="button" className="btn line" disabled={at === 0} onClick={() => setAt(at - 1)}>Back</button>
            <span aria-live="polite">Step {at + 1} of {tip.steps.length}<span className="sr">. {s.say}. {s.more}</span></span>
            {last
              ? <button type="button" className="btn green" onClick={() => show(which + 1)}>Next tip</button>
              : <button type="button" className="btn green" onClick={() => setAt(at + 1)}>Next step</button>}
          </div>
        </div>
        <div className="tip-map">
          <h3>{tip.what}</h3>
          {tip.works && <p className="tip-works">{tip.works}</p>}
          {tip.warn && <p className="tip-warn"><strong>Before you start.</strong> {tip.warn}</p>}
          <ol>
            {tip.steps.map((x, i) => (
              <li key={i} className={i < at ? 'done' : i === at ? 'now' : ''}>
                <button type="button" aria-current={i === at ? 'step' : undefined} onClick={() => setAt(i)}>
                  <span className="tip-n" aria-hidden="true">{i + 1}</span>
                  <span><b>{x.say}</b>{x.more && <small>{x.more}</small>}</span>
                </button>
              </li>
            ))}
          </ol>
          <p className="tip-note"><strong>Good to know.</strong> {tip.note}</p>
          <p className="muted">Steps from <a href={tip.url} target="_blank" rel="noopener noreferrer">Apple Support</a>, read on 27 December 2026. The grey shapes stand for everything else on your screen, and menus can move with an iOS update.</p>
        </div>
      </div>
    </section>
  );
};
