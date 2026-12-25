import assert from 'node:assert';
import { createServer } from 'node:http';
import { GET, POST } from '../api/chat';
import { productsIn, findProducts, getProducts, warrantyHelp } from '../src/site/assist';
import { WARRANTY } from '../src/data/warranty';

/** Runs the assistant against a stand-in for Gemini that replays a script. */
type Step = { hang?: boolean; status?: number; call?: [string, object]; say?: string };
let script: Step[] = [];
const seen: any[] = [];
const server = createServer((req, res) => {
  let body = '';
  req.on('data', d => (body += d)).on('end', () => {
    seen.push({ url: req.url, key: req.headers['x-goog-api-key'], body: JSON.parse(body) });
    const s = script.shift()!;
    if (s.hang) return void setTimeout(() => res.end('{}'), 700);
    res.statusCode = s.status || 200;
    const parts = s.call ? [{ functionCall: { id: 'c1', name: s.call[0], args: s.call[1] }, thoughtSignature: 'sig' }] : [{ text: s.say }];
    res.end(JSON.stringify(s.status ? { error: {} } : { candidates: [{ content: { role: 'model', parts } }] }));
  });
});
const url = 'https://vox.test/api/chat';
const post = (b: unknown, headers = {}) => POST(new Request(url, { method: 'POST', body: typeof b === 'string' ? b : JSON.stringify(b), headers }));
const chat = async (steps: Step[], ...texts: string[]) => {
  script = steps; seen.length = 0;
  const res = await post({ messages: texts.map((text, i) => ({ role: i % 2 ? 'vox' : 'user', text })) });
  return { status: res.status, ...(await res.json()) };
};
const log = console.error; console.error = () => {};
delete process.env.KV_REST_API_URL;

assert.equal((await post({ messages: [{ role: 'user', text: 'hi' }] })).status, 503);
await new Promise<void>(r => server.listen(0, r));
Object.assign(process.env, { GEMINI_API_KEY: 'test-key', GEMINI_TIMEOUT: '300', GEMINI_BASE_URL: `http://localhost:${(server.address() as any).port}` });
assert.deepEqual(await (await GET()).json(), { ready: true });

let r = await chat([{ say: 'Hi, how are you? What can I help you find today?' }], 'hi');
assert.equal(r.reply, 'Hi, how are you? What can I help you find today?');
assert.deepEqual(r.products, []);
assert.equal(seen[0].key, 'test-key');
assert(!JSON.stringify(r).includes('test-key') && !seen[0].url.includes('test-key'));
console.log('ok    the assistant greets, and the key stays on the server');

r = await chat([{ call: ['find_products', { category: 'Headphones', topics: ['anc'], max_price: 35000 }] }, { say: '**Sony WH-1000XM4** at ₹22,990.' }], 'headphones for flights');
assert.equal(r.reply, 'Sony WH-1000XM4 at ₹22,990.');
assert.deepEqual([r.products, r.topics], [['sony-wh1000xm4'], ['anc']]);
const back = seen[1].body.contents;
assert.equal(back[1].parts[0].thoughtSignature, 'sig');
assert.equal(back[2].parts[0].functionResponse.id, 'c1');
console.log('ok    recommendations come from a lookup');

r = await chat([{ say: 'Get the Apple iPhone 17.' }, { call: ['get_products', { names: ['iPhone 17'] }] }, { say: 'The Apple iPhone 17 is well reviewed.' }], 'which iphone?');
assert.deepEqual([r.status, r.products], [200, ['iphone-17']]);
r = await chat([{ say: 'It is ₹12,345.' }, { say: 'It is ₹12,345.' }, { say: 'It is ₹12,345.' }], 'how much?');
assert.equal(r.status, 502);
r = await chat([{ say: 'Under ₹30,000 is a good budget. For what use?' }], 'phone under 30k');
assert.equal(r.status, 200);
console.log('ok    products never looked up and invented prices are not shown');

r = await chat([{ call: ['get_products', { names: ['iPhone 17'] }] }, { say: 'It was ₹89,100 in December 2025.' }, { say: 'It was ₹89,100 on 25 December 2026.' }], 'price of iphone 17?');
assert.equal(r.reply, 'It was ₹89,100 on 25 December 2026.');
assert.match(seen[0].body.systemInstruction.parts[0].text, /Today is \d/);
console.log('ok    a wrong date is held back');

r = await chat([{ call: ['warranty_help', { brand: 'Apple' }] }, { say: 'Use the button below.' }], 'check my warranty');
assert.deepEqual(r.links, [{ label: 'Check Apple warranty', url: WARRANTY.Apple.url }]);
assert.equal(warrantyHelp({ brand: 'Acer' }).links, undefined);
await chat([{ say: 'Please leave that out.' }], 'my imei is 356938035643809, mail a@b.in, budget 30000');
assert(!/356938|a@b/.test(JSON.stringify(seen[0].body)) && /30000/.test(JSON.stringify(seen[0].body)));
assert.match(JSON.stringify(findProducts({ category: 'Smartphones', max_price: 15000 }).result), /cheapest_above_budget/);
console.log('ok    long numbers and emails never reach Google');
console.log('ok    warranty questions lead to the maker');

r = await chat([{ status: 429 }, { say: 'Hello!' }], 'hi');
assert.equal(r.reply, 'Hello!');
assert.notEqual(seen[0].url, seen[1].url);
r = await chat([{ hang: true }, { say: 'Hello!' }], 'hi');
assert.equal(r.reply, 'Hello!');
assert.equal((await chat([{ status: 429 }, { status: 429 }, { status: 429 }], 'hi')).status, 429);
assert.equal((await chat([{ status: 400 }], 'hi')).status, 502);
for (const bad of ['nope', {}, { messages: [] }, { messages: [{ role: 'system', text: 'x' }] }, { messages: [{ role: 'vox', text: 'x' }] }]) assert.equal((await post(bad)).status, 400);
assert.equal((await post('x'.repeat(31000))).status, 413);
assert.equal((await post({ messages: [{ role: 'user', text: 'hi' }] }, { origin: 'https://elsewhere.test' })).status, 403);
console.log('ok    busy or slow models, bad requests and other sites are handled');

const all = JSON.stringify(['Smartphones', 'Laptops', 'Wearables', 'Tablets', 'Headphones'].map(category => findProducts({ category }).result));
assert(!/undefined|null/.test(all));
assert.match(JSON.stringify(getProducts({ names: ['Surface Go 4'] }).result), /no real reviews/);
assert.deepEqual(productsIn('the iPhone 17, not the iPhone 18 Pro'), ['iphone-17', 'iphone-18-pro']);
const one = (n: string) => getProducts({ names: [n] }).result as any;
for (const [n, name] of [['Sony XM6', 'WH-1000XM6'], ['Nothing 2a', '2a'], ['Galaxy S24', 'Galaxy S24'], ['AirPods Pro 3', 'AirPods Pro 3'], ['iPhone 17', 'iPhone 17'], ['Galaxy S24 Ultra', 'S24 Ultra']]) assert(one(n).products[0]?.name.includes(name), n);
assert.equal(one('Galaxy S24').products[0].name.includes('Ultra'), false);
assert.equal(one('iPhone 17 Pro').products.length, 0);
assert.match(one('iPhone 17 Pro').not_found[0].note, /Not on VOX.*different product/);
assert.match(one('MacBook').not_found[0].note, /Several fit/);
console.log('ok    a product is never answered with a different one');
console.log('ok    the assistant never sees invented reviews');
console.error = log;
server.close();
