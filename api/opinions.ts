import { createHash } from 'node:crypto';

/**
 * Saves what people say on VOX in a Redis database (Vercel > Storage > Upstash).
 * Until a database is connected this answers 503 and the site hides the question.
 * No names, accounts or raw IP addresses are stored.
 */
declare const process: { env: Record<string, string | undefined> };

const SAYS = ['yes', 'unsure', 'no'];
const REASON = /^[a-z]{2,20}$/;
const ID = /^[a-z0-9-]{2,50}$/;
const DAILY_LIMIT = 40;

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } });

const db = () => {
  const url = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
  return url && token ? { url, token } : null;
};

async function run(commands: (string | number)[][]): Promise<any[]> {
  const { url, token } = db()!;
  const res = await fetch(`${url}/pipeline`, { method: 'POST', headers: { authorization: `Bearer ${token}` }, body: JSON.stringify(commands) });
  if (!res.ok) throw new Error(`database answered ${res.status}`);
  const out = (await res.json()) as { result?: unknown; error?: string }[];
  const bad = out.find(x => x.error);
  if (bad) throw new Error(bad.error);
  return out.map(x => x.result);
}

async function tally(id: string) {
  const [flat] = await run([['HGETALL', `op:${id}`]]);
  const says: Record<string, number> = { yes: 0, unsure: 0, no: 0 };
  const why: Record<string, number> = {};
  for (let i = 0; i < (flat || []).length; i += 2) {
    const n = Number(flat[i + 1]);
    if (flat[i] in says) says[flat[i]] = n;
    else if (flat[i].startsWith('why:')) why[flat[i].slice(4)] = n;
  }
  return { says, why };
}

export async function GET(request: Request) {
  if (!db()) return json({ error: 'not connected' }, 503);
  const id = new URL(request.url).searchParams.get('id') || '';
  if (!ID.test(id)) return json({ error: 'bad id' }, 400);
  try {
    return json(await tally(id));
  } catch {
    return json({ error: 'database unavailable' }, 502);
  }
}

export async function POST(request: Request) {
  if (!db()) return json({ error: 'not connected' }, 503);
  const raw = await request.text();
  if (raw.length > 2000) return json({ error: 'too long' }, 413);
  let b: any;
  try {
    b = JSON.parse(raw);
  } catch {
    return json({ error: 'bad request' }, 400);
  }
  const report = b?.report === true && String(b.note || '').trim().length >= 5;
  if (!b || !ID.test(b.id) || !(report || SAYS.includes(b.say))) return json({ error: 'bad request' }, 400);
  const day = new Date().toISOString().slice(0, 10);
  const ip = (request.headers.get('x-forwarded-for') || '').split(',')[0].trim();
  const who = `limit:${createHash('sha256').update(`${ip}|${day}|${db()!.token}`).digest('hex').slice(0, 24)}`;
  try {
    const [used] = await run([['INCR', who], ['EXPIRE', who, 86400]]);
    if (used > DAILY_LIMIT) return json({ error: 'too many answers today' }, 429);

    if (report) {
      await run([['LPUSH', 'reports', JSON.stringify({ day, id: b.id, note: String(b.note).trim().slice(0, 280) })], ['LTRIM', 'reports', 0, 1999]]);
      return json(await tally(b.id));
    }

    // The first call counts the answer. The second, optional, adds the reasons.
    if (!b.details) await run([['HINCRBY', `op:${b.id}`, b.say, 1]]);
    else {
      const why: string[] = [...new Set((Array.isArray(b.why) ? b.why : []).filter((x: unknown) => typeof x === 'string' && REASON.test(x)))].slice(0, 3) as string[];
      const note = String(b.note || '').trim().slice(0, 280);
      const commands: (string | number)[][] = why.map(x => ['HINCRBY', `op:${b.id}`, `why:${x}`, 1]);
      if (note || why.length)
        commands.push(
          ['LPUSH', 'notes', JSON.stringify({ day, id: b.id, say: b.say, why, note, owns: Boolean(b.owns), about: String(b.about || '').slice(0, 160) })],
          ['LTRIM', 'notes', 0, 4999]
        );
      if (commands.length) await run(commands);
    }
    return json(await tally(b.id));
  } catch {
    return json({ error: 'database unavailable' }, 502);
  }
}
