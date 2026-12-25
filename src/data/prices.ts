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
