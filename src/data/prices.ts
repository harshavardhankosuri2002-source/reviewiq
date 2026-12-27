/** Phones looked up by hand on Flipkart. Cheapest new one in stock, before bank and exchange offers. */
export const CHECKED = '25 Dec 2026';
export const IN_STOCK: Record<string, [price: string, version: string]> = {
  'iphone-18-pro': ['₹1,64,900', '256GB'], 'iphone-duo': ['₹2,99,900', '256GB'], 'iphone-17': ['₹89,100', '256GB'],
  'galaxy-s26-ultra': ['₹1,29,999', '256GB'], 'pixel-10a': ['₹55,999', '256GB'], 'oneplus-nord-6': ['₹47,259', '256GB'],
  'oneplus-15r': ['₹64,999', '256GB'], 'poco-x8-pro-max': ['₹48,999', '256GB'], 'nothing-phone-4a-pro': ['₹49,999', '128GB'],
  'iphone-16-pro-max': ['₹1,34,900', '256GB'], 'iphone-15': ['₹69,999', '128GB'], 'iphone-15-plus': ['₹69,900', '128GB'],
  'galaxy-s24-ultra': ['₹1,19,999', '256GB'], 'galaxy-s24': ['₹55,999', '256GB'], 'galaxy-s24-plus': ['₹59,999', '256GB'],
  'galaxy-s23-ultra': ['₹1,29,999', '512GB'], 'galaxy-z-fold-6': ['₹1,49,999', '256GB'], 'galaxy-z-flip-6': ['₹89,999', '256GB'],
  'galaxy-a35': ['₹18,999', '128GB'],
};
/** Listed, but every version was out of stock. */
export const SOLD_OUT = [
  'iphone-se-3', 'iphone-15-pro', 'iphone-14', 'galaxy-s23-fe', 'galaxy-a55', 'oneplus-12', 'oneplus-12r', 'oneplus-nord-4',
  'oneplus-11', 'oneplus-nord-ce-4', 'redmi-note-13-pro-plus', 'moto-edge-50-pro', 'realme-gt-6',
];
/** A search for the exact name found no listing. Another shop may still have it. */
export const NOT_LISTED = [
  'iphone-16', 'iphone-13', 'pixel-9-pro-xl', 'pixel-9', 'pixel-8a', 'pixel-8-pro', 'pixel-8', 'pixel-7a', 'xiaomi-14-ultra', 'xiaomi-14',
  'xiaomi-14-pro', 'xiaomi-13t-pro', 'nothing-phone-2', 'nothing-phone-2a', 'nothing-phone-1', 'cmf-phone-1', 'moto-razr-50-ultra', 'oneplus-open', 'vivo-x100-pro',
];

/** One shop's price for a new one, when it was seen, and what it applies to if not every version. */
export type Quote = [price: string, seen: string, only?: string];
const D27 = '27 Dec 2026';
/** Read on the maker's own Indian store. */
export const AT_MAKER: Record<string, Quote> = {
  'iphone-18-pro': ['₹1,64,900', D27], 'iphone-duo': ['₹2,99,900', D27], 'iphone-17': ['₹99,900', D27], 'iphone-16': ['₹89,900', D27],
  'galaxy-s26-ultra': ['₹1,41,999', D27], 'pixel-10a': ['₹55,999', D27], 'oneplus-nord-6': ['₹46,999', D27], 'oneplus-15r': ['₹59,999', D27],
  'macbook-neo': ['₹79,900', D27], 'macbook-air-13-m5': ['₹1,49,900', D27], 'ipad-air-11-m4': ['₹89,900', D27],
  'apple-watch-se-3': ['₹29,900', D27], 'airpods-pro-3': ['₹27,900', D27], 'sony-wh1000xm6': ['₹49,990', D27],
};
/** Seen in Amazon.in listings or dated reports. Amazon itself was not opened. */
export const AT_AMAZON: Record<string, Quote> = {
  'iphone-18-pro': ['₹1,62,900', 'Dec 2026'], 'iphone-duo': ['₹2,99,900', 'Dec 2026'], 'iphone-17': ['₹94,900', '4 Dec 2026'], 'iphone-16': ['₹71,999', 'Dec 2026'],
  'galaxy-s26-ultra': ['₹1,39,999', '26 Dec 2026'], 'pixel-10a': ['₹51,750', 'Dec 2026', 'Obsidian only'], 'oneplus-nord-6': ['₹46,999', 'Dec 2026'], 'oneplus-15r': ['₹59,999', '18 Dec 2026'],
  'macbook-neo': ['₹62,990', 'Dec 2026', 'Indigo only'], 'macbook-air-13-m5': ['₹1,34,900', 'Dec 2026'], 'ipad-air-11-m4': ['₹82,900', 'Dec 2026'],
  'sony-wh1000xm6': ['₹36,989', 'Dec 2026'],
};
/** Newer looks than IN_STOCK, and things that are not phones. */
export const AT_FLIPKART: Record<string, Quote> = {
  ...Object.fromEntries(Object.entries(IN_STOCK).map(([id, [price]]) => [id, [price, CHECKED] as Quote])),
  'galaxy-s26-ultra': ['₹1,29,999', D27, 'Cobalt Violet only'], 'macbook-neo': ['₹69,900', D27], 'macbook-air-13-m5': ['₹1,37,990', D27],
  'macbook-pro-14-m5': ['₹2,63,900', D27, '24GB with 1TB only'], 'apple-watch-series-11': ['₹32,500', D27, 'Jet Black only'], 'apple-watch-se-3': ['₹23,349', D27],
  'sony-wh1000xm6': ['₹36,990', D27], 'sony-wh1000xm5': ['₹23,499', D27], 'airpods-pro-3': ['₹22,990', D27], 'bose-qc-ultra': ['₹25,649', D27],
  'galaxy-watch-ultra': ['₹69,999', D27, 'White only'],
};
/** The version every price above is for. */
export const VERSION: Record<string, string> = {
  ...Object.fromEntries(Object.entries(IN_STOCK).map(([id, [, v]]) => [id, v])),
  'iphone-16': '128GB', 'macbook-neo': '256GB', 'macbook-air-13-m5': '512GB', 'macbook-pro-14-m5': '1TB', 'ipad-air-11-m4': '128GB, Wi-Fi',
  'apple-watch-series-11': '42mm, GPS', 'apple-watch-se-3': '40mm, GPS',
};
export const FLIPKART_OUT: Record<string, string> = { ...Object.fromEntries(SOLD_OUT.map(id => [id, CHECKED])), 'oneplus-pad-3': D27, 'apple-watch-ultra-2': D27 };
export const FLIPKART_NONE: Record<string, string> = { ...Object.fromEntries(NOT_LISTED.map(id => [id, CHECKED])), 'ipad-air-11-m4': D27 };
/** The makers whose shop now sells only newer models. */
export const APPLE_SELLS = ['iphone-18-pro', 'iphone-duo', 'iphone-17', 'iphone-16', 'macbook-neo', 'macbook-air-13-m5', 'ipad-air-11-m4', 'apple-watch-se-3', 'airpods-pro-3'];
