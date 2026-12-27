/**
 * Openly licensed photos from Wikimedia Commons, each checked by eye against the product.
 * [folder, file name, licence, author, note]
 */
const PHOTOS: Record<string, [string, string, string, string, string?]> = {
  'pixel-8a': ["a/a9", "Pixel 8a.jpg", "CC BY 4.0", "Miyako Fujimiya"],
  'nothing-phone-2': ["d/d0", "Nothing phone (2) (Booredatwork.com) 001.png", "CC BY 3.0", "Booredatwork.com"],
  'nothing-phone-2a': ["4/43", "Back of Nothing phone (2a) mock-up.jpg", "CC BY-SA 4.0", "Kyu3a", "Shows a shop display unit"],
  'apple-watch-ultra-2': ["3/33", "Apple Watch Ultra 2.jpg", "CC BY-SA 4.0", "Pangalau"],
  'iphone-15-pro': ["c/ca", "IPhone 15 Pro & iPhone 15 Pro Max.jpg", "CC BY-SA 4.0", "IPHONE 15", "Shown with the 15 Pro Max"],
  'iphone-15-plus': ["e/e8", "IPhone 15 plus.png", "CC BY-SA 4.0", "Ka Kit Pang"],
  'galaxy-s24-plus': ["6/66", "Samsung Galaxy S24+ 01.jpg", "CC BY-SA 4.0", "Ganesh Mohan T"],
  'galaxy-s23-ultra': ["b/b3", "Samsung Galaxy S23 Ultra, 512 GB, Lavender 20230416 HOF00318 RAW-Export cens.png", "CC BY 4.0", "PantheraLeo1359531"],
  'iphone-14': ["c/c8", "IPhone 14 Product Red.jpg", "CC BY-SA 4.0", "Hajoon0102"],
  'iphone-13': ["3/3c", "IPhone 13.jpg", "CC BY-SA 4.0", "Kskhh"],
  'galaxy-a35': ["c/ca", "Samsung Galaxy A35 5G 2024 (1).jpg", "CC BY-SA 4.0", "Captainmorlypogi1959"],
  'pixel-8-pro': ["d/d7", "Google Pixel 8 Pro, shown in Shibuya Stream 2.jpg", "CC0", "Syced"],
  'galaxy-z-fold-6': ["7/7a", "Samsung Galaxy Z Fold 6 (2).jpg", "CC BY 4.0", "Miyako Fujimiya"],
  'galaxy-z-flip-6': ["e/ec", "Samsung Galaxy Z Flip 6 (cropped).jpg", "CC BY 4.0", "Miyako Fujimiya"],
  'oneplus-open': ["0/07", "OnePlus Open.jpg", "CC BY-SA 4.0", "Miyako Fujimiya"],
  'pixel-7a': ["a/a6", "Google Pixel 7A.jpg", "CC BY 2.0", "Tatsuo Yamashita"],
  'pixel-8': ["4/4b", "Google Pixel 8 Rose rear.jpg", "CC BY-SA 4.0", "IXTA9839"],
  'nothing-phone-1': ["3/3b", "Nothing Phone (1) back - white.jpg", "CC BY-SA 4.0", "Premeditated"],
  'cmf-phone-1': ["3/31", "CMF Phone 1 (cropped).jpg", "CC BY-SA 4.0", "Saketh938"],
  'xiaomi-13t-pro': ["7/72", "Xiaomi 13T XIG04(アルパインブルー).jpg", "CC BY-SA 4.0", "けいあ", "Shows the 13T, which looks the same"],
  'macbook-air-15-m3': ["4/46", "Macbook Air 15 inch - 2 (blurred).jpg", "CC BY-SA 4.0", "KKPCW（Kyu3）"],
  'macbook-air-13-m3': ["d/db", "M5 Macbook Air 13 Sky Blue model.jpg", "CC BY-SA 4.0", "Kyu3a", "Shows the later M5 model, which has the same body"],
  'macbook-pro-14-m3-pro': ["5/58", "M3 Macbook Pro 14 inch Space Grey model (cropped).jpg", "CC BY-SA 4.0", "Kyu3a", "Shows the M3 version, which has the same body"],
  'surface-laptop-7': ["3/3a", "Microsoft Surface Laptop 7.jpg", "CC0", "StrangeApparition2011"],
  'surface-pro-11': ["7/7d", "Surface Pro 11 - 1.jpg", "CC BY-SA 4.0", "Kyu3a"],
  'apple-watch-series-10': ["0/06", "Apple Watch Series 10.png", "Public domain", "KK IN HK"],
  'apple-watch-se-2': ["f/f3", "Apple Watch SE 2 (GPS + Cellular, 40mm, Midnight) with Anchor Blue Sport Loop.jpg", "CC0", "AzureSaturn"],
  'galaxy-watch-6-classic': ["1/1c", "Samsung Galaxy Watch6 Classic 43mm.jpg", "CC0", "Mattmates"],
  'galaxy-watch-7': ["1/10", "Galaxy Watch7.jpg", "CC0", "Pierre-Félix Vautrin"],
  'garmin-venu-3': ["d/d0", "Garmin Venu 3 (a).JPG", "CC BY-SA 4.0", "C.Stadler/Bwag"],
  'garmin-forerunner-265': ["f/f4", "Forerunner 265.jpg", "CC0", "3r1ccc"],
  'garmin-forerunner-965': ["6/61", "Garmin Forerunner 965 with Garmin Run Taipei Watch Face installed.jpeg", "CC BY-SA 4.0", "SUNSmania41"],
  'pixel-watch-2': ["8/8c", "Google Pixel Watch 2, shown in Shibuya Stream.jpg", "CC0", "Syced"],
  'coros-pace-3': ["b/b4", "Coros Pace 3.jpeg", "CC BY-SA 4.0", "SUNSmania41"],
  'ipad-air-13-m2': ["5/56", "M2 iPad Air 13inti.jpg", "CC BY-SA 4.0", "Kyu3a"],
  'ipad-air-11-m2': ["e/e6", "IPad Air 11-inch (M2) back side (20250525 154602).jpg", "CC BY-SA 4.0", "茅野ふたば"],
  'ipad-10th-gen': ["8/8e", "Ipadtenthgen.jpg", "CC BY-SA 4.0", "Wiikiipediia"],
  'ipad-mini-6': ["3/3a", "IPad Mini 6 back side (20250525 154241).jpg", "CC BY-SA 4.0", "茅野ふたば"],
  'galaxy-tab-s9': ["0/05", "Samsung Galaxy Tab S9.png", "CC BY-SA 4.0", "AnVuong1222004 (11)"],
  'galaxy-tab-a9-plus': ["4/46", "Samsung Galaxy Tab A9+ tablet.jpg", "CC0", "JGBlue1509"],
  'xiaomi-pad-6': ["f/f0", "Xiaomi Pad 6 display.jpg", "CC0", "Myrat"],
  'xiaomi-pad-6s-pro': ["1/1e", "Xiaomi Pad 6S Pro.jpg", "CC BY-SA 4.0", "茅野ふたば"],
  'airpods-pro-2': ["2/2f", "AirPods Pro (2nd generation).jpg", "CC BY-SA 4.0", "Hajoon0102"],
  'bose-qc-ultra-earbuds': ["6/67", "Bose QuietComfort Ultra Earbuds - 3.jpg", "CC BY-SA 4.0", "Kyu3"],
  'iphone-17': ["6/6b", "Mist Blue iPhone 17.jpg", "CC0", "Ahmad Ali Karim"],
  'iphone-18-pro': ["3/36", "Apple iPhone 18 Pro (2026-11-13) 2.jpg", "CC BY-SA 4.0", "Olgierd Rudak"],
  'iphone-duo': ["a/a2", "Apple iPhone Duo.jpg", "CC BY 4.0", "SimonWaldherr"],
  'galaxy-s26-ultra': ["d/de", "Galaxy S26 Ultra lavender.jpg", "CC BY 4.0", "เวียร์"],
  'macbook-neo': ["9/9e", "MacBook Neo Indigo Touch ID.png", "CC BY-SA 4.0", "EvanTech10"],
  'macbook-air-13-m5': ["d/db", "M5 Macbook Air 13 Sky Blue model.jpg", "CC BY-SA 4.0", "Kyu3a"],
  'macbook-pro-14-m5': ["9/97", "MacBook Pro 14\" PROLED Silver (Screen On).png", "CC BY-SA 4.0", "EvanTech10", "Shows the M5 Pro version"],
  'airpods-pro-3': ["b/b9", "AirPods Pro 3 with case.jpg", "CC BY 3.0", "Auggie G"],
  'apple-watch-series-11': ["0/08", "Two Apple Watch Series 11 (cropped).png", "CC BY 3.0", "极客湾Geekerwan"],
  'ipad-air-11-m4': ["e/e6", "IPad Air 11-inch (M2) back side (20250525 154602).jpg", "CC BY-SA 4.0", "茅野ふたば", "Shows the earlier M2 model"],
};

const LICENCES: Record<string, string> = {
  'CC BY 2.0': 'https://creativecommons.org/licenses/by/2.0/',
  'CC BY 3.0': 'https://creativecommons.org/licenses/by/3.0/',
  'CC BY 4.0': 'https://creativecommons.org/licenses/by/4.0/',
  'CC BY-SA 4.0': 'https://creativecommons.org/licenses/by-sa/4.0/',
  CC0: 'https://creativecommons.org/publicdomain/zero/1.0/',
};

export interface PhotoCredit { src: string; page: string; licence: string; licenceUrl?: string; author: string; note?: string }

export const photoCredit = (productId: string): PhotoCredit | undefined => {
  const p = PHOTOS[productId];
  if (!p) return undefined;
  const [folder, name, licence, author, note] = p;
  const file = encodeURIComponent(name.replace(/ /g, '_'));
  return {
    src: `https://thumb.wikimedia.org/wikipedia/commons/thumb/${folder}/${file}/500px-${file}`,
    page: `https://commons.wikimedia.org/wiki/File:${file}`,
    licence, licenceUrl: LICENCES[licence], author, note,
  };
};
