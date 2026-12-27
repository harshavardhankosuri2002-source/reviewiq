import type { Topic } from '../site/evidence';

/** One reviewer's point: product, publication, topic. The words are looked up from the reviews, never typed here. */
export type Point = [id: string, publication: string, topic: Topic];

/** Home page: one product at a time with four reviewers around it, praise and complaints both. */
export const SPOTLIGHT: { id: string; name: string; tint: string; points: [string, Topic][] }[] = [
  { id: 'iphone-16', name: 'iPhone 16', tint: '#D3D8F4', points: [['Macworld', 'battery'], ['Tom’s Guide', 'screen'], ['TechRadar', 'camera'], ['GSMArena', 'value']] },
  { id: 'sony-wh1000xm5', name: 'Sony WH-1000XM5', tint: '#EADFC9', points: [['Digital Trends', 'anc'], ['Tom’s Guide', 'comfort'], ['Android Central', 'comfort'], ['Expert Reviews', 'portable']] },
  { id: 'galaxy-s24-ultra', name: 'Galaxy S24 Ultra', tint: '#D5DEDA', points: [['Stuff', 'build'], ['What Hi-Fi?', 'screen'], ['Android Central', 'screen'], ['BGR', 'value']] },
  { id: 'airpods-max', name: 'AirPods Max', tint: '#DDD8E8', points: [['What Hi-Fi?', 'sound'], ['Tom’s Guide', 'battery'], ['Cult of Mac', 'anc'], ['The Shortcut', 'value']] },
];

/** The two faint rows of reviews that drift behind the top of the home page. */
export const DRIFT: Point[][] = [
  [['iphone-16', 'Macworld', 'battery'], ['sony-wh1000xm5', 'Tom’s Guide', 'comfort'], ['pixel-9', 'TechRadar', 'camera'], ['iphone-15', 'GSMArena', 'value'], ['airpods-max', 'Cult of Mac', 'anc'], ['ipad-pro-13-m4', 'Digital Trends', 'software'], ['oneplus-12r', 'Tom’s Guide', 'battery'], ['galaxy-s24-ultra', 'What Hi-Fi?', 'screen']],
  [['pixel-9-pro-xl', 'Tom’s Guide', 'screen'], ['iphone-16-pro-max', 'Stuff', 'portable'], ['macbook-pro-16', 'TechRadar', 'performance'], ['iphone-16', 'Tom’s Guide', 'screen'], ['ipad-pro-13-m4', 'Digital Trends', 'screen'], ['airpods-max', 'Tom’s Guide', 'battery'], ['iphone-15', 'Tom’s Guide', 'value'], ['pixel-9', 'Tom’s Guide', 'value']],
];
export const DRIFT_TINT: Record<string, string> = {
  'iphone-16': '#D3D8F4', 'pixel-9': '#F3D9DE', 'pixel-9-pro-xl': '#DCDDE4', 'iphone-16-pro-max': '#F0DAC6', 'iphone-15': '#CBE6EF', 'galaxy-s24-ultra': '#D5DEDA',
  'airpods-max': '#DDD8E8', 'sony-wh1000xm5': '#EADFC9', 'macbook-pro-16': '#D9DEE2', 'oneplus-12r': '#CDE2F2', 'ipad-pro-13-m4': '#E3DAEC',
};

/** New in: the praise that leads each card, and one complaint. */
export const NEW_IN: [id: string, praise: [string, Topic], catchy: [string, Topic]][] = [
  ['iphone-18-pro', ['Gizmodo', 'performance'], ['Macworld', 'value']],
  ['galaxy-s26-ultra', ['Digit', 'screen'], ['Smartprix', 'build']],
  ['macbook-neo', ['Tom’s Guide', 'value'], ['Macworld', 'performance']],
  ['iphone-duo', ['91mobiles', 'screen'], ['Android Central', 'camera']],
  ['airpods-pro-3', ['What Hi-Fi?', 'sound'], ['T3', 'comfort']],
  ['iphone-17', ['TechRadar', 'value'], ['Macworld', 'camera']],
  ['macbook-air-13-m5', ['Digital Trends', 'battery'], ['Expert Reviews', 'value']],
  ['apple-watch-series-11', ['Engadget', 'battery'], ['Macworld', 'value']],
  ['macbook-pro-14-m5', ['TechRadar', 'screen'], ['Tom’s Hardware', 'value']],
  ['ipad-air-11-m4', ['Business Today', 'performance'], ['Engadget', 'screen']],
];
