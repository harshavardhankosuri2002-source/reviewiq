import React, { useEffect, useState } from 'react';
import { TOPICS, Topic } from './evidence';

type Say = 'yes' | 'unsure' | 'no';
interface Tally { says: Record<Say, number>; why: Record<string, number> }

const KEY = 'vox_opinions';
const mine = (): Record<string, Say> => {
  try { return JSON.parse(localStorage.getItem(KEY) || '{}'); } catch { return {}; }
};
const remember = (k: string, s: Say) => {
  try { localStorage.setItem(KEY, JSON.stringify({ ...mine(), [k]: s })); } catch { /* storage is off, so they may be asked again */ }
};

const COPY = {
  product: { ask: 'Would you buy it?', yes: 'Yes', unsure: 'I’m hesitating', no: 'No' },
  ask: { ask: 'Would you act on this answer?', yes: 'Yes', unsure: 'I’d hesitate', no: 'No' },
};
const TRUST: Record<string, string> = { few: 'Too few reviews', sources: 'I don’t know these sources', fit: 'It doesn’t fit me', unclear: 'I don’t follow the reasoning' };

async function call(body?: object, id?: string): Promise<Tally> {
  const res = await fetch(body ? '/api/opinions' : `/api/opinions?id=${id}`, body ? { method: 'POST', body: JSON.stringify(body) } : undefined);
  if (!res.ok) throw new Error(String(res.status));
  return res.json();
}

/** Asks one question, then why. It stays hidden until a database is connected, so nobody answers into the void. */
export const Opinion: React.FC<{ kind: 'product' | 'ask'; id: string; topics?: Topic[]; about?: string }> = ({ kind, id, topics = [], about = '' }) => {
  const key = kind === 'ask' ? `ask:${about}` : id;
  const [tally, setTally] = useState<Tally | null>(null);
  const [say, setSay] = useState<Say | null>(null);
  const [step, setStep] = useState<'ask' | 'why' | 'done'>('ask');
  const [why, setWhy] = useState<string[]>([]);
  const [note, setNote] = useState('');
  const [owns, setOwns] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let live = true;
    const before = mine()[key] || null;
    setTally(null); setSay(before); setStep(before ? 'done' : 'ask'); setWhy([]); setNote(''); setOwns(false); setError('');
    call(undefined, id).then(t => live && t.says && setTally(t)).catch(() => {});
    return () => { live = false; };
  }, [id, key]);

  if (!tally) return null;
  const c = COPY[kind];
  const reasons: [string, string][] = kind === 'ask' ? Object.entries(TRUST) : topics.map(t => [t, TOPICS[t].label]);

  const send = async (body: object, next: () => void) => {
    setBusy(true); setError('');
    try { setTally(await call(body)); next(); }
    catch (e) { setError((e as Error).message === '429' ? 'You’ve answered a lot today. Try again tomorrow.' : 'That didn’t save. Please try again.'); }
    setBusy(false);
  };
  const choose = (s: Say) => send({ id, say: s }, () => { setSay(s); remember(key, s); setStep('why'); });

  const { yes, unsure, no } = tally.says;
  const total = yes + unsure + no;
  const doubt = Object.entries(tally.why).filter(([k]) => k in TOPICS).sort((a, b) => b[1] - a[1])[0];

  return (
    <section className="opinion" aria-label={c.ask}>
      <h2 className="h2">{c.ask}</h2>
      {step === 'ask' && (
        <div className="acts">
          {(['yes', 'unsure', 'no'] as Say[]).map(s => <button key={s} type="button" className="btn line" disabled={busy} onClick={() => choose(s)}>{c[s]}</button>)}
        </div>
      )}
      {step === 'why' && say && (
        <form onSubmit={e => { e.preventDefault(); send({ id, say, details: true, why, note, owns, about }, () => setStep('done')); }}>
          <fieldset>
            <legend>{say === 'yes' && kind === 'product' ? 'What won you over? Pick up to three.' : say === 'yes' ? 'Good. Anything that still gave you pause?' : 'What’s holding you back? Pick up to three.'}</legend>
            <div className="chips tight">
              {reasons.map(([k, label]) => (
                <button key={k} type="button" className="chip" aria-pressed={why.includes(k)} disabled={!why.includes(k) && why.length >= 3}
                  onClick={() => setWhy(why.includes(k) ? why.filter(x => x !== k) : [...why, k])}>{label}</button>
              ))}
            </div>
          </fieldset>
          <label htmlFor={`note-${id}`}>In your own words, if you like</label>
          <textarea id={`note-${id}`} rows={3} maxLength={280} value={note} onChange={e => setNote(e.target.value)} />
          {kind === 'product' && <label className="tick"><input type="checkbox" checked={owns} onChange={e => setOwns(e.target.checked)} /> I own it, or have used it</label>}
          <div className="acts">
            <button type="submit" className="btn green" disabled={busy || (!why.length && !note.trim())}>Send</button>
            <button type="button" className="btn line" onClick={() => setStep('done')}>Skip</button>
          </div>
          <p className="muted">{kind === 'ask' ? 'Saved with your question, without your name.' : 'Saved without your name.'} Please leave out personal details.</p>
        </form>
      )}
      {step === 'done' && say && <p role="status">Thanks. You said “{c[say]}”.</p>}
      {error && <p role="alert" className="wrong">{error}</p>}
      {kind === 'product' && total > 0 && step !== 'why' && (
        <p className="muted">{total === 1 ? '1 visitor has answered' : `${total} visitors have answered`}: {yes} yes, {unsure} hesitating, {no} no.{doubt && total >= 5 ? ` They mention ${TOPICS[doubt[0] as Topic].inline} most.` : ''}</p>
      )}
    </section>
  );
};

/** A quiet way to tell VOX that a price, spec, link or summary is wrong. Hidden until the database is connected. */
export const ReportMistake: React.FC<{ id: string }> = ({ id }) => {
  const [ready, setReady] = useState(false);
  const [open, setOpen] = useState(false);
  const [note, setNote] = useState('');
  const [state, setState] = useState<'idle' | 'busy' | 'sent' | 'failed'>('idle');
  useEffect(() => {
    let live = true;
    setOpen(false); setNote(''); setState('idle');
    call(undefined, id).then(() => live && setReady(true)).catch(() => {});
    return () => { live = false; };
  }, [id]);
  if (!ready) return null;
  if (state === 'sent') return <section className="opinion report"><p role="status">Thanks. We’ll check it.</p></section>;
  if (!open) return <section className="opinion report"><button type="button" className="linkish" onClick={() => setOpen(true)}>Report a mistake on this page</button></section>;
  return (
    <section className="opinion report">
      <form onSubmit={async e => {
        e.preventDefault(); setState('busy');
        try { await call({ id, report: true, note }); setState('sent'); } catch { setState('failed'); }
      }}>
        <label htmlFor="report">What’s wrong, and where?</label>
        <textarea id="report" autoFocus rows={3} maxLength={280} value={note} onChange={e => setNote(e.target.value)} placeholder="The battery size is wrong" />
        <div className="acts">
          <button type="submit" className="btn green" disabled={state === 'busy' || note.trim().length < 5}>Send</button>
          <button type="button" className="btn line" onClick={() => setOpen(false)}>Cancel</button>
        </div>
        {state === 'failed' && <p role="alert" className="wrong">That didn’t send. Please try again.</p>}
        <p className="muted">Saved without your name. Please leave out personal details.</p>
      </form>
    </section>
  );
};
