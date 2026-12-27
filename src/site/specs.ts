/** One spec as a tile: the number people look for, then the rest of the line. */
export interface SpecTile { key: string; label: string; big: string; rest: string; number: boolean }

const NAMES: Record<string, string> = {
  display: 'Screen', chipset: 'Chip', gpu: 'Graphics', anc: 'Noise cancelling', connectivity: 'Connections', ram: 'Memory', diveRating: 'Water rating',
};
export const specName = (k: string) => NAMES[k] || k.replace(/([A-Z])/g, ' $1').replace(/^./, c => c.toUpperCase());

const tidy = (s: string) => {
  let t = s.replace(/\s+/g, ' ').replace(/^[\s,/+)–-]+|[\s,/(–-]+$| \+$/g, '').replace(/^(?:battery with|of battery life|battery life|battery|with(?! (?:noise|ANC|silicone))|of)\s+/i, '').trim();
  t = t.replace(/^\(([^()]*)\)$/, '$1').replace(/^\(([^()]*)\) (?:\+|with|\/) /, '$1, ');
  return /^(?:battery|of battery life|battery life|of)$/i.test(t) ? '' : t.replace(/^[a-z]/, c => c.toUpperCase());
};
const inches = (s: string) => s.replace(/(\d)"/g, '$1″');
const PATTERNS: Record<string, RegExp> = {
  battery: /(?:up to |around )?(\d[\d,.]*(?:-\d+)?) ?(mAh|Wh|hours|hrs|days)\b/i,
  weight: /^(\d[\d.]*) ?(kg|g)\b/,
  display: /^(\d[\d.]*)("|mm)/,
  camera: /^(?:[A-Z][A-Za-z]+ )*(\d+)(MP)\b/,
};

export function specTiles(specs: Record<string, string | undefined>): SpecTile[] {
  const out: SpecTile[] = [];
  for (const [key, raw] of Object.entries(specs)) {
    if (!raw) continue;
    const label = specName(key);
    const m = !/^unlimited/i.test(raw) && raw.match(PATTERNS[key] || /$^/);
    if (m) {
      const unit = m[2] === 'hrs' ? 'hours' : m[2] === '"' ? '″' : m[2];
      const upTo = /^up to/i.test(m[0]);
      const after = raw.slice(m.index! + m[0].length).replace(/^ ?\([\d.]+ lbs\)/, '');
      let rest = tidy(raw.slice(0, m.index) + after);
      if (key === 'weight' && !/^(?:for|or\b|each|per earbud|case|without|with |tablet|with silicone|wi-fi)/i.test(rest)) rest = ''; // the rest is only praise
      const charging: RegExpMatchArray | null | false = key === 'battery' && rest.match(/^(\d+W) charging$/i);
      out.push({ key, label: upTo ? `${label}, up to` : label, big: `${m[1]}${unit === '″' || unit === 'MP' ? '' : ' '}${unit}`, rest: charging ? '' : inches(rest), number: true });
      if (charging) out.push({ key: 'charging', label: 'Charging', big: charging[1], rest: '', number: true });
      continue;
    }
    if (key === 'chipset') {
      const cut = raw.search(/ [(+&]| with /);
      const name = (cut > 0 ? raw.slice(0, cut) : raw).trim();
      if (name.length <= 30) { out.push({ key, label, big: name.replace(/ chip$/, ''), rest: cut > 0 ? inches(tidy(raw.slice(cut))) : '', number: false }); continue; }
    }
    out.push(raw.length <= 24 ? { key, label, big: inches(raw), rest: '', number: false } : { key, label, big: '', rest: inches(raw), number: false });
  }
  return out;
}
