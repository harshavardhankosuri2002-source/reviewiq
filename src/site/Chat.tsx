import React, { useCallback, useEffect, useRef, useState } from 'react';
import { formatINR } from '../utils/currency';
import { answer, joinList, understand } from './ask';
import { CATEGORY_TOPICS, countLabel, getProduct, isPublished, newerThan, reviewsAbout, reviewsOf, reviewsOn, TOPICS, Topic } from './evidence';
import { WARRANTY } from '../data/warranty';
import { Opinion } from './Opinion';
import { AskBox, Dot, DotButtons, Link, Mark, Photo, Reader, usePageTitle, useSite } from './ui';

interface Message {
  role: 'user' | 'vox';
  text: string;
  products?: string[];
  topics?: Topic[];
  links?: { label: string; url: string }[];
  /** Written by the counting rules because the assistant couldn't be reached. */
  plain?: boolean;
}
interface Thread { from: string; messages: Message[] }

const KEY = 'vox_chat';
const load = (): Thread => {
  try {
    const t = JSON.parse(sessionStorage.getItem(KEY) || '');
    if (Array.isArray(t.messages)) return t;
  } catch { /* nothing saved, or storage is off */ }
  return { from: '', messages: [] };
};
const IDEAS = ['Laptop under 1 lakh for a student', 'Phone with a great camera, not Apple', 'Sony XM6 or AirPods Pro 3?', 'Watch for running under 50k'];

/** The answer VOX can always give: counted from the reviews, with no language model. */
function plainAnswer(messages: Message[]): Message {
  const turns = messages.filter(m => m.role === 'user').map(m => m.text);
  const last = turns[turns.length - 1];
  const say = (text: string, more: Partial<Message> = {}): Message => ({ role: 'vox', text, plain: true, ...more });
  if (/^\s*(hi+|hello|hey+|namaste|good (morning|afternoon|evening))\b[\s!.,]*(vox|there)?[\s!.,]*$/i.test(last)) return say('Hi there! What are you shopping for today?');
  if (/^\s*(thanks?|thank you|thx|bye|ok(ay)?|great)\b.{0,20}$/i.test(last)) return say('Happy to help. Is there another product you’d like to look at?');
  if (/warranty|guarantee/i.test(last)) {
    const brand = Object.keys(WARRANTY).find(b => new RegExp(`\\b${b}\\b`, 'i').test(last));
    if (!brand) return say('I can’t look up a warranty myself, but I can point you to the maker. Which brand is it?');
    const w = WARRANTY[brand];
    return say(`I can’t see your warranty from here, but ${brand} can help. Have ${w.needs} ready.`, { links: [{ label: w.checks ? `Check ${brand} warranty` : `${brand} support`, url: w.url }] });
  }
  const c = understand(turns);
  const a = answer(c);
  if (a.tone === 'ask') return say('Which kind of product are you after: a phone, laptop, watch, tablet or headphones?');
  if (!a.winner) return say('Nothing I have real reviews for fits that. Try a higher budget or another brand.');
  const lead = a.tone === 'about' ? `Here’s what reviewers say about the ${a.winner.name}.` : `I’d pick the ${a.winner.name}, at ${formatINR(a.winner.priceMSRP)}.`;
  return say(`${lead} ${a.why}\nThe catch: ${a.catch}`, { products: a.ranked.slice(0, 3).map(p => p.id), topics: c.topics });
}

async function reply(messages: Message[]): Promise<Message> {
  try {
    const res = await fetch('/api/chat', {
      method: 'POST',
      signal: AbortSignal.timeout(45000),
      body: JSON.stringify({ messages: messages.slice(-14).map(({ role, text }) => ({ role, text })) }),
    });
    if (!res.ok) throw new Error(String(res.status));
    const d = await res.json();
    if (!d.reply) throw new Error('empty');
    return { role: 'vox', text: d.reply, products: d.products, topics: d.topics, links: d.links };
  } catch {
    return plainAnswer(messages);
  }
}

const Text: React.FC<{ text: string }> = ({ text }) => {
  const blocks: (string | string[])[] = [];
  text.split('\n').map(l => l.trim()).filter(Boolean).forEach(l => {
    const last = blocks[blocks.length - 1];
    if (!l.startsWith('- ')) blocks.push(l);
    else if (Array.isArray(last)) last.push(l.slice(2));
    else blocks.push([l.slice(2)]);
  });
  return <>{blocks.map((b, i) => (Array.isArray(b) ? <ul key={i}>{b.map(x => <li key={x}>{x}</li>)}</ul> : <p key={i}>{b}</p>))}</>;
};

/** The reviews behind a reply, so nobody has to take the assistant's word for it. */
const Evidence: React.FC<{ ids: string[]; topics: Topic[] }> = ({ ids, topics }) => {
  const [sel, setSel] = useState<string | null>(null);
  const items = ids.map(id => getProduct(id)!).filter(p => p && isPublished(p.id));
  if (!items.length) return null;
  const allowed = CATEGORY_TOPICS[items[0].category];
  const picked = topics.filter(t => allowed.includes(t));
  const cols = (picked.length ? picked : allowed.filter(t => items.some(p => reviewsAbout(p.id, t).length))).slice(0, 4);
  const pool = items.flatMap(p => reviewsOn(p.id, cols));
  return (
    <details className="proof">
      <summary>See the reviews behind this</summary>
      <div className="scroll">
        <table className="count">
          <thead><tr><th scope="col">Product</th>{cols.map(t => <th scope="col" key={t}>{TOPICS[t].label}</th>)}</tr></thead>
          <tbody>
            {items.map(p => (
              <tr key={p.id}>
                <th scope="row">{p.name}</th>
                {cols.map(t => {
                  const rs = reviewsAbout(p.id, t);
                  return <td key={t}>{rs.length ? <DotButtons reviews={rs} selected={sel ?? pool[0]?.id} onSelect={setSel} name={`${p.name}, ${TOPICS[t].label}`} /> : <span className="muted">No reviews</span>}</td>;
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Reader reviews={pool.length ? pool : reviewsOf(items[0].id)} selected={sel} onSelect={setSel} showProduct />
    </details>
  );
};

const VoxTurn: React.FC<{ m: Message }> = ({ m }) => {
  const items = (m.products || []).map(id => getProduct(id)!).filter(Boolean);
  return (
    <div className="says-vox">
      <span className="who"><Mark size={26} /><span className="sr">VOX says</span></span>
      <div>
        <Text text={m.text} />
        {m.links && m.links.length > 0 && <div className="acts">{m.links.map(l => <a key={l.url} className="btn line" href={l.url} target="_blank" rel="noopener noreferrer">{l.label}</a>)}</div>}
        {items.length > 0 && (
          <ul className="cards">
            {items.map(p => (
              <li key={p.id}>
                <Link to={`/product/${p.id}`}>
                  <Photo product={p} />
                  <span className="card-text">
                    <strong>{p.name}</strong>
                    <span className="price">{formatINR(p.priceMSRP)}</span>
                    {isPublished(p.id) ? <span className="minidots">{reviewsOf(p.id).map(r => <Dot key={r.id} s={r.sentiment} size={12} />)}<span className="sr">{countLabel(reviewsOf(p.id))}</span></span> : <span className="muted">No real reviews yet</span>}
                    {newerThan(p) && !items.includes(newerThan(p)!) && <span className="muted">Newer: {newerThan(p)!.name}</span>}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
        {items.length > 0 && <Evidence ids={items.map(p => p.id)} topics={m.topics || []} />}
        {m.plain && <p className="muted small">The assistant isn’t available right now, so this is VOX’s plain count.</p>}
      </div>
    </div>
  );
};

export const Ask: React.FC = () => {
  const { path, go } = useSite();
  const from = new URLSearchParams(path.split('?')[1] || '').getAll('q').filter(Boolean).join(': ').slice(0, 500);
  const [thread, setThread] = useState<Thread>(load);
  const [busy, setBusy] = useState(false);
  const run = useRef(0);
  const asked = useRef<HTMLParagraphElement>(null);
  const { messages } = thread;
  usePageTitle(messages[0]?.text.slice(0, 60) || 'Ask VOX');

  const send = useCallback(async (text: string, start?: string) => {
    const q = text.trim().slice(0, 500);
    if (!q) return;
    const id = ++run.current;
    const before = start === undefined ? load() : { from: start, messages: [] };
    const asked: Thread = { ...before, messages: [...before.messages, { role: 'user', text: q }] };
    const keep = (t: Thread) => { try { sessionStorage.setItem(KEY, JSON.stringify(t)); } catch { /* the chat lasts until the page closes */ } setThread(t); };
    keep(asked); setBusy(true);
    const answered = await reply(asked.messages);
    // "New chat" or a newer question makes this one stale
    if (id !== run.current) return;
    keep({ ...asked, messages: [...asked.messages, answered] }); setBusy(false);
  }, []);

  // A question from another page starts a chat. Coming back to the same address reopens it.
  useEffect(() => {
    const saved = load();
    if (from && saved.from !== from) send(from, from);
    else if (saved.messages.length && saved.messages[saved.messages.length - 1].role === 'user' && !run.current) {
      // The page was reloaded before the reply came
      const unanswered = saved.messages[saved.messages.length - 1].text;
      try { sessionStorage.setItem(KEY, JSON.stringify({ ...saved, messages: saved.messages.slice(0, -1) })); } catch { /* storage is off */ }
      send(unanswered);
    }
  }, [from, send]);

  useEffect(() => { if (messages.length > 1 || busy) asked.current?.scrollIntoView({ block: 'start', behavior: 'smooth' }); }, [messages.length, busy]);

  const reset = () => {
    run.current++;
    try { sessionStorage.removeItem(KEY); } catch { /* storage is off */ }
    setThread({ from: '', messages: [] }); setBusy(false); go('/ask');
  };

  const note = <p className="muted small">Replies are written by Google’s Gemini from VOX’s reviews. Google may read and keep what you type, so leave out personal details. For adults.</p>;

  if (!messages.length)
    return (
      <section className="ask-start first">
        <h1 className="h1 huge">What are you shopping for?</h1>
        <AskBox id="ask-first" label="Say it in your own words" placeholder="Budget, use, what annoys you" onAsk={q => send(q, '')} />
        <div className="ideas">{IDEAS.map(x => <button key={x} type="button" className="linkish" onClick={() => send(x, '')}>{x}</button>)}</div>
        {note}
      </section>
    );

  const last = messages[messages.length - 1];
  const names = (last.products || []).map(id => getProduct(id)).filter(Boolean).map(p => p!.name);
  /** What the link says, and what it asks. */
  const nudges: [string, string][] = busy || !names.length ? [] : [
    ...(names.length > 1 ? [['Compare the top two', `Compare the ${joinList(names.slice(0, 2))}`] as [string, string]] : []),
    ['Anything cheaper?', 'Anything cheaper?'],
    ['Check the warranty', `Help me check the ${names[0]}’s warranty`],
  ];

  return (
    <section className="chat">
      <h1 className="sr">Ask VOX</h1>
      <div className="chat-note">{note}</div>
      <div className="thread" role="log" aria-live="polite" aria-busy={busy}>
        {messages.map((m, i) => (m.role === 'user' ? <p key={i} ref={asked} className="says-you"><span className="sr">You said </span>{m.text}</p> : <VoxTurn key={i} m={m} />))}
        {busy && <div className="says-vox"><span className="who"><Mark size={26} /></span><p className="thinking">Checking the reviews<i /><i /><i /></p></div>}
        {!busy && last.role === 'vox' && names.length > 0 && <Opinion kind="ask" id="ask-vox" about={`${messages.filter(m => m.role === 'user').map(m => m.text).join(' / ').slice(0, 110)} > ${last.products![0]}`} />}
      </div>
      <div className="follow">
        <div className="ideas">
          {nudges.map(([label, q]) => <button key={label} type="button" className="linkish" onClick={() => send(q)}>{label}</button>)}
          <button type="button" className="linkish quiet" onClick={reset}>New chat</button>
        </div>
        <AskBox id="ask-more" label="Message VOX" hideLabel placeholder="Message VOX" onAsk={q => { if (!busy) send(q); }} />
      </div>
    </section>
  );
};
