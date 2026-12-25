import assert from 'node:assert';
import { createServer } from 'node:http';
import { GET, POST } from '../api/opinions';

/** Runs the opinions endpoint against a tiny stand-in for the Redis database. */
const hashes: Record<string, Record<string, number>> = {};
const lists: Record<string, string[]> = {};
const counters: Record<string, number> = {};
const server = createServer((req, res) => {
  let body = '';
  req.on('data', d => (body += d)).on('end', () => {
    const out = JSON.parse(body).map(([cmd, key, a, b]: any[]) => {
      if (cmd === 'HINCRBY') { hashes[key] ??= {}; return { result: (hashes[key][a] = (hashes[key][a] || 0) + b) }; }
      if (cmd === 'HGETALL') return { result: Object.entries(hashes[key] || {}).flatMap(([k, v]) => [k, String(v)]) };
      if (cmd === 'INCR') return { result: (counters[key] = (counters[key] || 0) + 1) };
      if (cmd === 'LPUSH') { (lists[key] ??= []).unshift(a); return { result: 1 }; }
      return { result: 1 };
    });
    res.end(JSON.stringify(out));
  });
});
const url = 'https://vox.test/api/opinions';
const post = (b: unknown, ip = '1.1.1.1') => POST(new Request(url, { method: 'POST', body: typeof b === 'string' ? b : JSON.stringify(b), headers: { 'x-forwarded-for': ip } }));

assert.equal((await GET(new Request(`${url}?id=iphone-17`))).status, 503);
await new Promise<void>(r => server.listen(0, r));
process.env.KV_REST_API_URL = `http://localhost:${(server.address() as any).port}`;
process.env.KV_REST_API_TOKEN = 'test';

assert.deepEqual(await (await GET(new Request(`${url}?id=iphone-17`))).json(), { says: { yes: 0, unsure: 0, no: 0 }, why: {} });
assert.equal((await post({ id: 'iphone-17', say: 'unsure' })).status, 200);
const after = await (await post({ id: 'iphone-17', say: 'unsure', details: true, why: ['value', 'camera', '<b>', 'value'], note: 'x'.repeat(500) })).json();
assert.deepEqual(after, { says: { yes: 0, unsure: 1, no: 0 }, why: { value: 1, camera: 1 } });
assert.equal(JSON.parse(lists.notes[0]).note.length, 280);
for (const bad of ['nope', {}, { id: '../x', say: 'yes' }, { id: 'iphone-17', say: 'maybe' }, null]) assert.equal((await post(bad)).status, 400);
assert.equal((await post('x'.repeat(3000))).status, 413);
assert.equal((await post({ id: 'iphone-17', report: true, note: 'Battery size is wrong' }, '3.3.3.3')).status, 200);
assert.equal(JSON.parse(lists.reports[0]).id, 'iphone-17');
assert.equal((await post({ id: 'iphone-17', report: true, note: ' ' }, '3.3.3.3')).status, 400);
let last = 0;
for (let i = 0; i < 41; i++) last = (await post({ id: 'pixel-10a', say: 'yes' }, '2.2.2.2')).status;
assert.equal(last, 429);
assert(!JSON.stringify([counters, lists]).includes('2.2.2.2'));
server.close();
console.log('ok    opinions are counted, checked, limited and anonymous');
