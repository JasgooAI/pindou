import type { Color } from '@/types';

/**
 * RGB 转 Lab 色彩空间
 * Lab 色彩空间更接近人眼感知
 */
export function rgbToLab(r: number, g: number, b: number): [number, number, number] {
  // sRGB 转线性 RGB
  let rLinear = r / 255;
  let gLinear = g / 255;
  let bLinear = b / 255;

  // Gamma 校正
  rLinear = rLinear > 0.04045 ? Math.pow((rLinear + 0.055) / 1.055, 2.4) : rLinear / 12.92;
  gLinear = gLinear > 0.04045 ? Math.pow((gLinear + 0.055) / 1.055, 2.4) : gLinear / 12.92;
  bLinear = bLinear > 0.04045 ? Math.pow((bLinear + 0.055) / 1.055, 2.4) : bLinear / 12.92;

  // 转换为 XYZ (D65 白点)
  const x = (rLinear * 0.4124564 + gLinear * 0.3575761 + bLinear * 0.1804375) / 0.95047;
  const y = rLinear * 0.2126729 + gLinear * 0.7151522 + bLinear * 0.0721750;
  const z = (rLinear * 0.0193339 + gLinear * 0.1191920 + bLinear * 0.9503041) / 1.08883;

  // XYZ 转 Lab
  const epsilon = 0.008856;
  const kappa = 903.3;

  const fx = x > epsilon ? Math.pow(x, 1 / 3) : (kappa * x + 16) / 116;
  const fy = y > epsilon ? Math.pow(y, 1 / 3) : (kappa * y + 16) / 116;
  const fz = z > epsilon ? Math.pow(z, 1 / 3) : (kappa * z + 16) / 116;

  const L = 116 * fy - 16;
  const a = 500 * (fx - fy);
  const bVal = 200 * (fy - fz);

  return [L, a, bVal];
}

/**
 * Hex 颜色转 RGB
 */
export function hexToRgb(hex: string): [number, number, number] {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  if (!result) {
    return [0, 0, 0];
  }
  return [parseInt(result[1], 16), parseInt(result[2], 16), parseInt(result[3], 16)];
}

/**
 * RGB 转 Hex
 */
export function rgbToHex(r: number, g: number, b: number): string {
  return '#' + [r, g, b].map((x) => x.toString(16).padStart(2, '0')).join('');
}

/**
 * CIEDE2000 色差计算
 * 这是目前最精确的色差计算方法，考虑了人眼对不同颜色区域的敏感度差异
 */
export function ciede2000(
  lab1: [number, number, number],
  lab2: [number, number, number]
): number {
  const [L1, a1, b1] = lab1;
  const [L2, a2, b2] = lab2;

  // 权重因子 (标准值为 1)
  const kL = 1;
  const kC = 1;
  const kH = 1;

  // 计算 C* 和 h
  const C1 = Math.sqrt(a1 * a1 + b1 * b1);
  const C2 = Math.sqrt(a2 * a2 + b2 * b2);
  const Cab = (C1 + C2) / 2;

  const G = 0.5 * (1 - Math.sqrt(Math.pow(Cab, 7) / (Math.pow(Cab, 7) + Math.pow(25, 7))));

  const a1Prime = a1 * (1 + G);
  const a2Prime = a2 * (1 + G);

  const C1Prime = Math.sqrt(a1Prime * a1Prime + b1 * b1);
  const C2Prime = Math.sqrt(a2Prime * a2Prime + b2 * b2);

  const h1Prime = Math.atan2(b1, a1Prime) * (180 / Math.PI);
  const h2Prime = Math.atan2(b2, a2Prime) * (180 / Math.PI);

  const h1PrimeAdjusted = h1Prime < 0 ? h1Prime + 360 : h1Prime;
  const h2PrimeAdjusted = h2Prime < 0 ? h2Prime + 360 : h2Prime;

  // 计算差值
  const deltaLPrime = L2 - L1;
  const deltaCPrime = C2Prime - C1Prime;

  let deltahPrime: number;
  if (C1Prime * C2Prime === 0) {
    deltahPrime = 0;
  } else {
    const dhPrime = h2PrimeAdjusted - h1PrimeAdjusted;
    if (Math.abs(dhPrime) <= 180) {
      deltahPrime = dhPrime;
    } else if (dhPrime > 180) {
      deltahPrime = dhPrime - 360;
    } else {
      deltahPrime = dhPrime + 360;
    }
  }

  const deltaHPrime =
    2 * Math.sqrt(C1Prime * C2Prime) * Math.sin((deltahPrime * Math.PI) / 360);

  // 计算平均值
  const LPrimeAvg = (L1 + L2) / 2;
  const CPrimeAvg = (C1Prime + C2Prime) / 2;

  let hPrimeAvg: number;
  if (C1Prime * C2Prime === 0) {
    hPrimeAvg = h1PrimeAdjusted + h2PrimeAdjusted;
  } else {
    const hDiff = Math.abs(h1PrimeAdjusted - h2PrimeAdjusted);
    if (hDiff <= 180) {
      hPrimeAvg = (h1PrimeAdjusted + h2PrimeAdjusted) / 2;
    } else if (h1PrimeAdjusted + h2PrimeAdjusted < 360) {
      hPrimeAvg = (h1PrimeAdjusted + h2PrimeAdjusted + 360) / 2;
    } else {
      hPrimeAvg = (h1PrimeAdjusted + h2PrimeAdjusted - 360) / 2;
    }
  }

  const T =
    1 -
    0.17 * Math.cos(((hPrimeAvg - 30) * Math.PI) / 180) +
    0.24 * Math.cos((2 * hPrimeAvg * Math.PI) / 180) +
    0.32 * Math.cos(((3 * hPrimeAvg + 6) * Math.PI) / 180) -
    0.2 * Math.cos(((4 * hPrimeAvg - 63) * Math.PI) / 180);

  const deltaTheta = 30 * Math.exp(-Math.pow((hPrimeAvg - 275) / 25, 2));
  const RC = 2 * Math.sqrt(Math.pow(CPrimeAvg, 7) / (Math.pow(CPrimeAvg, 7) + Math.pow(25, 7)));
  const SL = 1 + (0.015 * Math.pow(LPrimeAvg - 50, 2)) / Math.sqrt(20 + Math.pow(LPrimeAvg - 50, 2));
  const SC = 1 + 0.045 * CPrimeAvg;
  const SH = 1 + 0.015 * CPrimeAvg * T;
  const RT = -Math.sin((2 * deltaTheta * Math.PI) / 180) * RC;

  // 最终色差
  const deltaE = Math.sqrt(
    Math.pow(deltaLPrime / (kL * SL), 2) +
      Math.pow(deltaCPrime / (kC * SC), 2) +
      Math.pow(deltaHPrime / (kH * SH), 2) +
      RT * (deltaCPrime / (kC * SC)) * (deltaHPrime / (kH * SH))
  );

  return deltaE;
}

/**
 * 预计算色板的 Lab 值（性能优化）
 */
export function precomputePaletteLab(
  palette: Color[]
): Map<string, [number, number, number]> {
  const labMap = new Map<string, [number, number, number]>();

  for (const color of palette) {
    const rgb = color.rgb || hexToRgb(color.hex);
    const lab = rgbToLab(rgb[0], rgb[1], rgb[2]);
    labMap.set(color.id, lab);
  }

  return labMap;
}

/**
 * 找到色板中最接近的颜色
 */
export function findClosestColor(
  rgb: [number, number, number],
  palette: Color[],
  labCache?: Map<string, [number, number, number]>
): Color {
  const targetLab = rgbToLab(rgb[0], rgb[1], rgb[2]);

  let closestColor = palette[0];
  let minDeltaE = Infinity;

  for (const color of palette) {
    let colorLab: [number, number, number];

    if (labCache && labCache.has(color.id)) {
      colorLab = labCache.get(color.id)!;
    } else {
      const colorRgb = color.rgb || hexToRgb(color.hex);
      colorLab = rgbToLab(colorRgb[0], colorRgb[1], colorRgb[2]);
    }

    const deltaE = ciede2000(targetLab, colorLab);

    if (deltaE < minDeltaE) {
      minDeltaE = deltaE;
      closestColor = color;
    }
  }

  return closestColor;
}

/**
 * 批量匹配颜色（带缓存优化）
 */
export function matchColorsToPatette(
  pixels: [number, number, number][],
  palette: Color[]
): { color: Color; count: number }[] {
  // 预计算色板 Lab 值
  const labCache = precomputePaletteLab(palette);

  // 使用 Map 统计颜色使用次数
  const colorCounts = new Map<string, { color: Color; count: number }>();

  // 颜色匹配缓存（相同 RGB 不重复计算）
  const matchCache = new Map<string, Color>();

  for (const pixel of pixels) {
    const pixelKey = `${pixel[0]},${pixel[1]},${pixel[2]}`;

    let matchedColor: Color;
    if (matchCache.has(pixelKey)) {
      matchedColor = matchCache.get(pixelKey)!;
    } else {
      matchedColor = findClosestColor(pixel, palette, labCache);
      matchCache.set(pixelKey, matchedColor);
    }

    const existing = colorCounts.get(matchedColor.id);
    if (existing) {
      existing.count++;
    } else {
      colorCounts.set(matchedColor.id, { color: matchedColor, count: 1 });
    }
  }

  // 转换为数组并按数量排序
  return Array.from(colorCounts.values()).sort((a, b) => b.count - a.count);
}
