import type { Topic } from '../site/evidence';

/** Home page examples where two reviewers answered the same question differently. The answers come from the reviews; the advice is VOX's. */
export const DUELS: { id: string; tab: string; topic: Topic; question: string; yes: string; no: string; advice: string; tint: string }[] = [
  {
    id: 'sony-wh1000xm5', tab: 'Sony XM5', topic: 'comfort', question: 'Is the Sony XM5 comfortable?', yes: 'Digital Trends', no: 'Tom’s Guide', tint: '#D9C7A8',
    advice: 'Both can be right. Short trips should be fine. If you wear headphones for hours, or in the heat, try them on first.',
  },
  {
    id: 'iphone-15', tab: 'iPhone 15', topic: 'value', question: 'Is the iPhone 15 good value?', yes: 'Tom’s Guide', no: 'GSMArena', tint: '#A9D6E5',
    advice: 'It depends what you compare it with. Yes, if you only want an iPhone. No, if you’d be happy with Android.',
  },
  {
    id: 'airpods-max', tab: 'AirPods Max', topic: 'battery', question: 'Do the AirPods Max last long enough?', yes: 'Cult of Mac', no: 'Tom’s Guide', tint: '#CFC6DE',
    advice: 'It depends on your day. 20 hours covers most of them. For the longest flights, bring the cable.',
  },
];
