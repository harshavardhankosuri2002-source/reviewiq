/**
 * Flat products photographed at an angle. The four corners in the photo (pixels, in a copy 500 wide) are pulled back to the product's
 * true shape, so nothing looks slanted. Corners go round the upright product: top left, top right, bottom right, bottom left.
 */
export interface Flat { h: number; ratio: number; round: number; corners: number[]; rim?: boolean }
const f = (h: number, ratio: number, round: number, corners: number[], rim?: boolean): Flat => ({ h, ratio, round, corners, rim });

/** ratio: height by width, from the makers' sizes. round: corner radius as a share of the width. rim: the photo hides the thin frame, so it is drawn. */
export const FLATS: Record<string, Flat> = {
  'iphone-18-pro': f(667, 2.086, 0.17, [125.3, 47.3, 408.9, 47.3, 404.5, 641.9, 125.3, 641.9]),
  'iphone-17': f(750, 2.092, 0.17, [101.6, 91, 380.7, 91, 383.2, 673.6, 107.8, 667.4]),
  'iphone-15-pro': f(375, 2.076, 0.17, [63.3, 34.3, 217.7, 34.5, 217.7, 354.7, 63.3, 354.7]),
  'iphone-14': f(842, 2.052, 0.15, [72.4, 76.3, 429.3, 70.6, 400.2, 711.5, 111.3, 711.5]),
  'iphone-13': f(667, 2.052, 0.14, [158.2, 135.6, 335.4, 141.8, 335.8, 494.7, 176.4, 518.2]),
  'galaxy-s26-ultra': f(667, 2.095, 0.07, [107.9, 43.3, 317.7, 30.4, 312.5, 398.6, 169, 405.8], true),
  'galaxy-s24-plus': f(694, 2.088, 0.12, [53, 90, 220, 27.5, 277.5, 339.4, 179, 422.5], true),
  'galaxy-a35': f(668, 2.073, 0.1, [71.1, 67.8, 409.8, 64.2, 363.4, 590.7, 125.2, 601.3]),
  'galaxy-z-flip-6': f(1093, 2.296, 0.09, [24.3, 15.1, 481.1, 10.1, 480.8, 1091.1, 20.5, 1085.4]),
  'galaxy-z-fold-6': f(664, 1.158, 0.03, [180.7, 140.8, 443.1, 182.4, 340.7, 538, 79.7, 426.4], true),
  'galaxy-s23-ultra': f(979, 2.092, 0.04, [33, 22, 472, 22, 472, 954, 33, 954]),
  'pixel-8a': f(500, 2.092, 0.15, [177.1, 31.7, 353, 30.3, 357.5, 426.6, 179.6, 427.3]),
  'pixel-8': f(750, 2.126, 0.08, [101.3, 73.8, 381.5, 73.8, 387, 663.1, 110.6, 667.8]),
  'pixel-8-pro': f(664, 2.125, 0.06, [111.8, 60.8, 296.5, 74.8, 299.5, 459.3, 137, 486.7]),
  'pixel-7a': f(375, 2.088, 0.12, [5, 259, 66, 161, 369, 217.5, 365, 321]),
  'xiaomi-13t-pro': f(333, 2.14, 0.09, [371, 74, 484, 150, 137, 279, 31, 173]),
  'nothing-phone-1': f(889, 2.1, 0.14, [71.5, 3.4, 451.3, 40.8, 428.6, 813.7, 56.3, 825.2]),
  'nothing-phone-2': f(369, 2.122, 0.13, [133.3, 41, 275, 40.5, 279.1, 347.6, 133.3, 342.4]),
  'nothing-phone-2a': f(889, 2.119, 0.16, [87.7, 94.9, 414, 84.5, 447.2, 789.3, 118.6, 800.5]),
  'cmf-phone-1': f(898, 2.13, 0.1, [50.6, 36.1, 441.2, 35.6, 449.8, 862.9, 52.9, 867.7]),
  'oneplus-open': f(500, 2.093, 0.07, [153.2, 39.8, 350.7, 39.7, 352.9, 455.8, 153.6, 455.2]),
  'ipad-air-11-m4': f(667, 1.387, 0.08, [51.8, 62.9, 451.2, 65.4, 458.2, 624.8, 46.6, 624.8]),
  'ipad-air-11-m2': f(667, 1.387, 0.08, [51.8, 62.9, 451.2, 65.4, 458.2, 624.8, 46.6, 624.8]),
  'ipad-10th-gen': f(736, 1.385, 0.09, [46.2, 79.1, 452.4, 79.1, 437.2, 617.6, 60.6, 615.1]),
  'ipad-mini-6': f(667, 1.45, 0.11, [74.8, 102.9, 415.2, 102.9, 415.6, 598.7, 73.3, 596.3]),
  'galaxy-tab-a9-plus': f(225, 0.656, 0.03, [81.8, 7.8, 409.4, 7.8, 408, 221, 81.8, 219.2]),
  'galaxy-tab-s9': f(388, 0.652, 0.03, [1, 2.7, 485.4, 2.7, 487.1, 308.2, 5.8, 319.5]),
};

/** The CSS transform that carries the four corners onto a w by h rectangle. */
export function straighten(c: number[], w: number, h: number): string {
  const to = [[0, 0], [w, 0], [w, h], [0, h]];
  const A: number[][] = [], b: number[] = [];
  to.forEach(([u, v], i) => {
    const x = c[i * 2], y = c[i * 2 + 1];
    A.push([x, y, 1, 0, 0, 0, -u * x, -u * y], [0, 0, 0, x, y, 1, -v * x, -v * y]);
    b.push(u, v);
  });
  for (let i = 0; i < 8; i++) {
    let p = i;
    for (let j = i; j < 8; j++) if (Math.abs(A[j][i]) > Math.abs(A[p][i])) p = j;
    [A[i], A[p]] = [A[p], A[i]]; [b[i], b[p]] = [b[p], b[i]];
    for (let j = 0; j < 8; j++) if (j !== i) { const m = A[j][i] / A[i][i]; for (let k = i; k < 8; k++) A[j][k] -= m * A[i][k]; b[j] -= m * b[i]; }
  }
  const s = b.map((x, i) => x / A[i][i]);
  return `matrix3d(${s[0]},${s[3]},0,${s[6]},${s[1]},${s[4]},0,${s[7]},0,0,1,0,${s[2]},${s[5]},0,1)`;
}
