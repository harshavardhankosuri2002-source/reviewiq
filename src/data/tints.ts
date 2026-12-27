/** A soft background for each product, picked to suit its photo. Anything not listed gets one of the general colours. */
const TINTS: Record<string, string> = {
  'iphone-16-pro-max': '#F0DAC6', 'iphone-16': '#D3D8F4', 'iphone-15': '#CBE6EF', 'iphone-se-3': '#F3DCD0', 'iphone-18-pro': '#D3DCEB', 'galaxy-s24-ultra': '#D5DEDA', 'galaxy-s24': '#E9E3C4',
  'galaxy-s23-fe': '#CFE6DA', 'galaxy-a55': '#D6DBF0', 'pixel-9-pro-xl': '#DCDDE4', 'pixel-9': '#F3D9DE', 'oneplus-12': '#CFE5D9', 'oneplus-12r': '#CDE2F2', 'oneplus-nord-4': '#D5DEEF', 'xiaomi-14': '#D3E3D6',
  'redmi-note-13-pro-plus': '#DEDAF0', 'moto-edge-50-pro': '#C9E6E9', 'moto-razr-50-ultra': '#E0D9F0', 'realme-gt-6': '#E2E1DC', 'vivo-x100-pro': '#CBE5E8', 'sony-wh1000xm5': '#EADFC9', 'airpods-max': '#DDD8E8',
  'macbook-pro-16': '#D9DEE2', 'galaxy-watch-ultra': '#F6DCC4', 'ipad-pro-13-m4': '#E3DAEC', 'galaxy-tab-s9-ultra': '#EBDCE6', 'garmin-instinct-2x-solar': '#DADFDC',
  'macbook-neo': '#DCE6E4', 'apple-watch-series-11': '#E4E2DD', 'iphone-17': '#F0E3D3', 'galaxy-s26-ultra': '#E6DDF3', 'iphone-duo': '#E2E4DA', 'iphone-14': '#F4DEDA', 'macbook-air-13-m5': '#DCE4EE', 'macbook-pro-14-m5': '#EFE0CE', 'ipad-air-11-m4': '#D9E4F0', 'airpods-pro-3': '#DDE7E2',
};
const GENERAL = ['#D3D8F4', '#F0DAC6', '#CFE5D9', '#EADFC9', '#CBE6EF', '#F3D9DE', '#E3DAEC', '#D9DEE2'];
export const tintOf = (id: string): string => TINTS[id] || GENERAL[[...id].reduce((n, c) => n + c.charCodeAt(0), 0) % GENERAL.length];
