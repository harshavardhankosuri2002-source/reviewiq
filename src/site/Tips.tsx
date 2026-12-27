import React, { useState } from 'react';
import { Product } from '../types';
import { tintOf } from '../data/tints';
import { Frame, Step, makerOf, tipsFor } from '../data/tips';

const ICONS: Record<string, string> = {
  Attachment: 'M21 11.500 12.500 20a5.500 5.500 0 0 1-7.800-7.800l8.500-8.500a3.700 3.700 0 0 1 5.200 5.200l-8.500 8.500a1.800 1.800 0 0 1-2.600-2.600l7.800-7.800',
  Done: 'M4 12.500 9.500 18 20 6.500',
  Recents: 'M7 5v14M12 5v14M17 5v14',
  'App icon': 'M8 4h8a4 4 0 0 1 4 4v8a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4V8a4 4 0 0 1 4-4Z',
  Info: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18ZM12 11v5M12 7.500v.1',
  Record: 'M12 20a8 8 0 1 0 0-16 8 8 0 0 0 0 16ZM12 14a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z',
  Stop: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18ZM9 9h6v6H9Z',
  Microphone: 'M12 3a3 3 0 0 1 3 3v5a3 3 0 0 1-6 0V6a3 3 0 0 1 3-3ZM5.500 11a6.500 6.500 0 0 0 13 0M12 17.500V21',
  Layout: 'M4 5h16v14H4ZM12 5v14',
  Start: 'M5 5h6v6H5ZM13 5h6v6h-6ZM5 13h6v6H5ZM13 13h6v6h-6Z',
  'Apple menu': 'M5 7h14M5 12h14M5 17h9',
  'Theatre Mode': 'M3 5h10v6a5 5 0 0 1-10 0ZM6 8.500v.1M10 8.500v.1M6 12c1.200 1 2.800 1 4 0M16 9h5v6a5 5 0 0 1-8.500 3.500M17.500 12.500v.1',
  'Water Lock': 'M12 3c4 5 6 8 6 11a6 6 0 0 1-12 0c0-3 2-6 6-11Z',
  Controls: 'M4 7h9M17 7h3M4 17h3M11 17h9M15 4.500v5M9 14.500v5',
};
const Bars: React.FC<{ n: number }> = ({ n }) => <>{Array.from({ length: n }, (_, i) => <i key={i} className="scr-bar" />)}</>;

/** Headphones seen from the front, with the right earcup marked. */
const Cans: React.FC<{ off: boolean }> = ({ off }) => (
  <svg className="cans" viewBox="0 0 320 320" aria-hidden="true">
    <path d="M62 190V160a98 98 0 0 1 196 0v30" fill="none" stroke="#101614" strokeWidth="20" />
    <rect x="34" y="172" width="58" height="108" rx="27" fill={off ? '#45524C' : '#0B5D45'} /><rect x="228" y="172" width="58" height="108" rx="27" fill="#45524C" />
    {!off && <rect x="22" y="160" width="82" height="132" rx="38" fill="none" stroke="#0B5D45" strokeWidth="5" strokeDasharray="10 9" />}
    <text x="63" y="236" textAnchor="middle" fill="#fff" fontWeight="600" fontSize="26">R</text><text x="257" y="236" textAnchor="middle" fill="#fff" fontWeight="600" fontSize="26">L</text>
  </svg>
);

/** The screen for one step. Only the thing to press is named, everything else is a grey shape. */
const Screen: React.FC<{ s: Step; at: number; frame: Frame }> = ({ s, at, frame }) => {
  if (frame === 'cans') return <Cans off={s.times === 'off'} />;
  const rows = frame === 'laptop' ? 3 : 5;
  const above = /^Your (name|AirPods)/.test(s.tap) ? 0 : 1 + (at % (rows - 2));
  return (
    <div className={`phone as-${frame}`} aria-hidden="true">
      {s.kind === 'side' && <span className="phone-side"><b>{s.times}</b></span>}
      {frame === 'watch' && <span className={s.kind === 'crown' ? 'phone-crown on' : 'phone-crown'}>{s.kind === 'crown' && <b>Hold</b>}</span>}
      <div className="scr" key={at}>
        <span className="scr-top" />
        {s.kind !== 'app' && <span className="scr-title">{s.on}</span>}
        {s.kind === 'app' && <div className="scr-apps">{Array.from({ length: 12 }, (_, i) => i === 4 ? <span key={i} className="hit"><i /><b>{s.tap}</b></span> : <span key={i}><i /></span>)}</div>}
        {s.kind === 'row' && <><Bars n={above} /><span className="scr-row hit">{s.tap}<svg width="8" height="14" viewBox="0 0 8 14"><path d="m1 1 6 6-6 6" fill="none" stroke="currentColor" strokeWidth="2" /></svg></span><Bars n={rows - 1 - above} /></>}
        {s.kind === 'switch' && <><span className="scr-row hit">{s.tap}<em /></span><Bars n={rows - 2} /></>}
        {s.kind === 'button' && <><Bars n={rows - 2} /><span className="scr-btn hit">{s.tap}</span></>}
        {s.kind === 'icon' && <>{frame !== 'watch' && <Bars n={rows === 3 ? 0 : 3} />}<span className="scr-icon hit"><svg width="30" height="30" viewBox="0 0 24 24"><path d={ICONS[s.tap]} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg></span><b className="scr-name">{s.tap}</b></>}
        {s.kind === 'side' && frame !== 'watch' && <Bars n={4} />}
        {s.kind === 'keys' && <span className="scr-keys">{s.tap.split(' + ').map(k => <kbd key={k} className="hit">{k}</kbd>)}</span>}
        {s.kind === 'swipe' && <span className="scr-swipe hit"><svg width="34" height="96" viewBox="0 0 34 96"><path d="M17 3v86M4 76l13 14 13-14" fill="none" stroke="currentColor" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" /></svg></span>}
        {s.kind === 'page' && <span className="scr-page"><i /><i /><i /><i /></span>}
      </div>
    </div>
  );
};

/** One tip at a time, with every tap from start to finish. */
export const Tips: React.FC<{ product: Product }> = ({ product: p }) => {
  const { tips, frame } = tipsFor(p);
  const [which, setWhich] = useState(0);
  const [at, setAt] = useState(0);
  if (!tips.length) return null;
  const tip = tips[which], s = tip.steps[at], last = at === tip.steps.length - 1;
  const show = (i: number) => { setWhich((i + tips.length) % tips.length); setAt(0); };
  return (
    <section className="sect tips">
      <h2 className="h2 watch-head">Did you know it can do this?</h2>
      <p className="watch-note">{tips.length > 1 ? 'Pick a moment, then follow it one step at a time.' : `${tip.when}. Follow it one step at a time.`}</p>
      {tips.length > 1 && <div className="tip-picks" role="group" aria-label="Moments">
        {tips.map((t, i) => <button key={t.id} type="button" aria-pressed={i === which} onClick={() => show(i)}>{t.when}</button>)}
      </div>}
      <div className="tip">
        <div className="tip-show">
          <div className={`tip-stage on-${s.frame || frame}`} style={{ background: tintOf(p.id) }}>
            <Screen s={s} at={at} frame={s.frame || frame} />
          </div>
          <div className="tip-move">
            <button type="button" className="btn line" disabled={at === 0} onClick={() => setAt(at - 1)}>Back</button>
            <span aria-live="polite">Step {at + 1} of {tip.steps.length}<span className="sr">. {s.say}. {s.more}</span></span>
            {last
              ? <button type="button" className="btn green" onClick={() => show(which + 1)}>{tips.length > 1 ? 'Next tip' : 'Start again'}</button>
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
          <p className="muted">Steps from <a href={tip.url} target="_blank" rel="noopener noreferrer">{makerOf(tip.url)} Support</a>, read on 27 December 2026.{(s.frame || frame) === 'cans' ? '' : ' The grey shapes stand for everything else on your screen, and menus can move with a software update.'}</p>
        </div>
      </div>
    </section>
  );
};
