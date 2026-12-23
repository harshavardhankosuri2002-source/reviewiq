import React from 'react';
import { Product } from '../types';

/** Body colours by finish, so a drawing matches the version on sale. [front, shade, detail] */
const FINISH: [RegExp, [string, string, string]][] = [
  [/copper/i, ['#2B2A2A', '#161515', '#B98058']],
  [/green|celadon|mint/i, ['#B9D3C4', '#8FB3A0', '#3E5A4C']],
  [/blue|navy/i, ['#4A5F7C', '#33455F', '#AFC3DB']],
  [/silver|platinum|white|transparent/i, ['#E3E6E8', '#BEC5C9', '#707A80']],
  [/gr[ae]y|graphite|slate|metallic/i, ['#7C848A', '#5B6369', '#C9D0D4']],
];
const BLACK: [string, string, string] = ['#33383B', '#1D2123', '#8E989D'];
const finish = (p: Product) => FINISH.find(([re]) => re.test(p.colorVariant || (/airpods/i.test(p.name) ? 'White' : '')))?.[1] || BLACK;

const Lens: React.FC<{ x: number; y: number; r: number }> = ({ x, y, r }) => (
  <><circle cx={x} cy={y} r={r} fill="#14181A" /><circle cx={x} cy={y} r={r * 0.55} fill="#2E3B46" /><circle cx={x - r * 0.25} cy={y - r * 0.25} r={r * 0.18} fill="#9FB4C4" /></>
);

const PhoneBack: React.FC<{ id: string; c: string[] }> = ({ id, c }) => (
  <>
    <rect x="66" y="16" width="86" height="178" rx="14" fill={c[1]} />
    <rect x="63" y="14" width="86" height="178" rx="14" fill={c[0]} />
    {/xiaomi-14-ultra|oneplus-11/.test(id) ? (
      <><circle cx={id === 'oneplus-11' ? 98 : 106} cy="58" r={id === 'oneplus-11' ? 27 : 33} fill={c[1]} /><Lens x={id === 'oneplus-11' ? 88 : 94} y={48} r={8} /><Lens x={id === 'oneplus-11' ? 108 : 118} y={48} r={8} /><Lens x={id === 'oneplus-11' ? 88 : 94} y={70} r={8} /><circle cx={id === 'oneplus-11' ? 108 : 118} cy="70" r="4" fill="#F4E9C8" /></>
    ) : /pixel/.test(id) ? (
      <><rect x="70" y="36" width="50" height="22" rx="11" fill={c[1]} /><Lens x={83} y={47} r={8} /><Lens x={105} y={47} r={8} /><circle cx="131" cy="47" r="4" fill="#F4E9C8" /></>
    ) : /nord-ce-4/.test(id) ? (
      <><Lens x={82} y={38} r={11} /><Lens x={82} y={68} r={11} /><circle cx="82" cy="89" r="4" fill="#F4E9C8" /></>
    ) : /poco/.test(id) ? (
      <><rect x="71" y="23" width="28" height="62" rx="14" fill={c[1]} /><Lens x={85} y={38} r={10} /><Lens x={85} y={66} r={10} /></>
    ) : /nothing/.test(id) ? (
      <><rect x="69" y="21" width="74" height="42" rx="14" fill={c[1]} /><Lens x={82} y={34} r={8} /><Lens x={82} y={52} r={7} /><Lens x={101} y={34} r={7} /><circle cx="126" cy="42" r="12" fill="#14181A" />{[0, 1, 2].map(i => <circle key={i} cx={120 + i * 6} cy="42" r="1.8" fill="#fff" />)}</>
    ) : (
      <><rect x="70" y="22" width="44" height="44" rx="11" fill={c[1]} /><Lens x={82} y={35} r={8} /><Lens x={102} y={53} r={8} />{/xiaomi/.test(id) && <Lens x={82} y={53} r={8} />}<circle cx="102" cy="35" r="4" fill="#F4E9C8" /></>
    )}
  </>
);

const Laptop: React.FC<{ id: string; c: string[] }> = ({ id, c }) => {
  const game = /rog|tuf|alienware|legion|omen|razer|predator/.test(id);
  const glow = /razer/.test(id) ? '#4FBF5B' : /omen|predator/.test(id) ? '#D8574A' : /rog|alienware/.test(id) ? '#6C7BE0' : '#E08A3E';
  const flip = /yoga|spectre/.test(id);
  return (
    <>
      <rect x="30" y="34" width="152" height={game ? 100 : 104} rx={game ? 4 : 8} fill={c[1]} />
      <rect x="35" y="39" width="142" height={game ? 88 : 94} rx="3" fill="#16211D" />
      <path d={`M35 ${game ? 104 : 108}C70 78 96 124 128 96S164 74 177 82V${game ? 127 : 133}H35z`} fill={game ? glow : '#3FB68F'} opacity=".85" />
      <path d={`M35 ${game ? 116 : 121}C68 102 104 134 177 100V${game ? 127 : 133}H35z`} fill={game ? '#101614' : '#0B5D45'} opacity=".8" />
      <path d="M22 141h168l8 22a5 5 0 0 1-5 6H19a5 5 0 0 1-5-6z" fill={c[0]} />
      <path d="M35 145h142l4 11H31z" fill={game ? glow : c[1]} opacity={game ? 0.55 : 1} />
      {/thinkpad/.test(id) && <circle cx="106" cy="150" r="2.4" fill="#D13B2E" />}
      <rect x="88" y="159" width="36" height="6" rx="2" fill={c[1]} />
      {flip && <><rect x="52" y="135" width="16" height="6" rx="3" fill={c[2]} /><rect x="144" y="135" width="16" height="6" rx="3" fill={c[2]} /></>}
    </>
  );
};

const Watch: React.FC<{ id: string; c: string[] }> = ({ id, c }) => {
  const square = /apple/.test(id);
  return (
    <>
      <path d="M80 62L85 12h42l5 50zM80 150l5 50h42l5-50z" fill={c[1]} />
      {square ? (
        <><rect x="62" y="52" width="88" height="106" rx="26" fill={c[0]} /><rect x="69" y="59" width="74" height="92" rx="20" fill="#101614" /><rect x="150" y="84" width="6" height="22" rx="3" fill={c[2]} /></>
      ) : (
        <><circle cx="106" cy="106" r="53" fill={c[0]} />{/fenix/.test(id) && [0, 72, 144, 216, 288].map(a => <circle key={a} cx={106 + 48 * Math.sin((a * Math.PI) / 180)} cy={106 - 48 * Math.cos((a * Math.PI) / 180)} r="2" fill={c[2]} />)}<circle cx="106" cy="106" r="44" fill="#101614" /><rect x="157" y="84" width="7" height="14" rx="3" fill={c[2]} /><rect x="157" y="114" width="7" height="14" rx="3" fill={c[2]} /></>
      )}
      <text x="106" y="112" textAnchor="middle" fontSize="25" fontWeight="600" fill="#fff" fontFamily="'Familjen Grotesk', Arial, sans-serif">10:09</text>
      <path d="M84 128h30" stroke="#3FB68F" strokeWidth="5" strokeLinecap="round" /><path d="M119 128h9" stroke="#E9A23B" strokeWidth="5" strokeLinecap="round" />
    </>
  );
};

const Tablet: React.FC<{ c: string[] }> = ({ c }) => (
  <>
    <rect x="16" y="36" width="180" height="134" rx="11" fill={c[1]} />
    <rect x="24" y="44" width="164" height="118" rx="5" fill="#16211D" />
    <path d="M24 126C64 92 98 146 138 108S176 88 188 96V157a5 5 0 0 1-5 5H29a5 5 0 0 1-5-5z" fill="#3FB68F" opacity=".85" />
    <path d="M24 142c44-22 88 20 164-20v35a5 5 0 0 1-5 5H29a5 5 0 0 1-5-5z" fill="#0B5D45" opacity=".85" />
    <circle cx="106" cy="40" r="1.6" fill={c[2]} />
  </>
);

const Over: React.FC<{ c: string[] }> = ({ c }) => (
  <>
    <path d="M45 122V96a61 61 0 0 1 122 0v26" fill="none" stroke={c[0]} strokeWidth="13" strokeLinecap="round" />
    <path d="M60 60a61 61 0 0 1 92 0" fill="none" stroke={c[1]} strokeWidth="13" strokeLinecap="round" />
    <rect x="56" y="104" width="17" height="66" rx="8" fill="#101614" /><rect x="139" y="104" width="17" height="66" rx="8" fill="#101614" />
    <rect x="26" y="98" width="36" height="78" rx="18" fill={c[0]} /><rect x="150" y="98" width="36" height="78" rx="18" fill={c[0]} />
    <path d="M36 118v38M176 118v38" stroke={c[2]} strokeWidth="3" strokeLinecap="round" />
  </>
);

const Buds: React.FC<{ id: string; c: string[] }> = ({ id, c }) => {
  const stem = /nothing|galaxy|airpods/.test(id);
  const bud = (
    <>
      {stem && <rect x="-9" y="6" width="17" height="56" rx="8.5" fill={c[1]} />}
      <ellipse cx="14" cy="6" rx="13" ry="11" fill="#14181A" />
      <circle r="21" fill={c[0]} /><circle cx="-4" cy="-3" r="6" fill={c[2]} />
    </>
  );
  return (
    <>
      <rect x="42" y="112" width="128" height="72" rx="30" fill={c[0]} /><path d="M42 140h128" stroke={c[1]} strokeWidth="3" /><circle cx="106" cy="156" r="3" fill="#3FB68F" />
      <g transform="translate(70 48)">{bud}</g><g transform="translate(142 48) scale(-1 1)">{bud}</g>
    </>
  );
};

export const isEarbuds = (p: Product) => /buds|airpods pro|wf-|true wireless|nothing ear/i.test(p.name);

/** A drawing of the product in its own colour, for the few without an openly licensed photo. */
export const Illustration: React.FC<{ product: Product; className?: string }> = ({ product: p, className }) => {
  const c = finish(p);
  return (
    <svg viewBox="0 0 212 212" width="148" height="148" role="img" aria-label={`Drawing of the ${p.name}`} className={className}>
      {p.category === 'Laptops' ? <Laptop id={p.id} c={c} />
        : p.category === 'Tablets' ? <Tablet c={c} />
        : p.category === 'Wearables' ? <Watch id={p.id} c={c} />
        : p.category === 'Headphones' ? (isEarbuds(p) ? <Buds id={p.id} c={c} /> : <Over c={c} />)
        : <PhoneBack id={p.id} c={c} />}
    </svg>
  );
};
