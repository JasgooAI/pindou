import type { Color, GridSize, BOMItem } from '@/types';
import { matchColorsToPatette, hexToRgb } from './color-match';

/**
 * 像素化处理结果
 */
export interface PixelateResult {
  /** 像素化后的图片 Data URL */
  imageDataUrl: string;
  /** 像素网格数据（每个像素对应的颜色ID） */
  pixelGrid: string[][];
  /** BOM 物料清单 */
  bom: BOMItem[];
  /** 珠子总数 */
  totalCount: number;
}

/**
 * 从 Base64 Data URL 加载图片
 */
function loadImage(dataUrl: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = dataUrl;
  });
}

/**
 * 计算裁剪区域（居中裁剪为正方形）
 */
function calculateCropArea(
  width: number,
  height: number
): { x: number; y: number; size: number } {
  const size = Math.min(width, height);
  const x = (width - size) / 2;
  const y = (height - size) / 2;
  return { x, y, size };
}

/**
 * 将图片像素化并匹配到色板
 * @param imageDataUrl 图片 Data URL
 * @param gridSize 网格大小
 * @param palette 色板
 * @returns 像素化结果
 */
export async function pixelateImage(
  imageDataUrl: string,
  gridSize: GridSize,
  palette: Color[]
): Promise<PixelateResult> {
  // 加载图片
  const img = await loadImage(imageDataUrl);

  // 创建 Canvas 用于处理
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d')!;

  // 计算裁剪区域（居中正方形）
  const crop = calculateCropArea(img.width, img.height);

  // 设置 Canvas 大小为网格大小
  canvas.width = gridSize;
  canvas.height = gridSize;

  // 绘制缩小后的图片（自动平均采样）
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(
    img,
    crop.x,
    crop.y,
    crop.size,
    crop.size,
    0,
    0,
    gridSize,
    gridSize
  );

  // 获取像素数据
  const imageData = ctx.getImageData(0, 0, gridSize, gridSize);
  const pixels: [number, number, number][] = [];

  // 提取每个像素的 RGB 值
  for (let i = 0; i < imageData.data.length; i += 4) {
    const r = imageData.data[i];
    const g = imageData.data[i + 1];
    const b = imageData.data[i + 2];
    pixels.push([r, g, b]);
  }

  // 使用 CIEDE2000 匹配颜色
  const colorStats = matchColorsToPatette(pixels, palette);

  // 创建颜色 ID 到 Color 对象的映射
  const colorMap = new Map<string, Color>();
  for (const color of palette) {
    colorMap.set(color.id, color);
  }

  // 为每个像素找到匹配的颜色
  const pixelGrid: string[][] = [];
  const matchedPixels: Color[] = [];

  // 创建像素匹配缓存
  const matchCache = new Map<string, Color>();
  for (const stat of colorStats) {
    // 这个循环只是为了填充 colorMap
  }

  // 重新遍历像素，生成网格和匹配结果
  let pixelIndex = 0;
  for (let y = 0; y < gridSize; y++) {
    const row: string[] = [];
    for (let x = 0; x < gridSize; x++) {
      const pixel = pixels[pixelIndex];
      const pixelKey = `${pixel[0]},${pixel[1]},${pixel[2]}`;

      let matchedColor: Color;
      if (matchCache.has(pixelKey)) {
        matchedColor = matchCache.get(pixelKey)!;
      } else {
        // 从 colorStats 中找到这个像素匹配的颜色
        // 需要重新计算（因为 matchColorsToPatette 没有保留像素级映射）
        const { findClosestColor, precomputePaletteLab } = require('./color-match');
        const labCache = precomputePaletteLab(palette);
        matchedColor = findClosestColor(pixel, palette, labCache);
        matchCache.set(pixelKey, matchedColor);
      }

      row.push(matchedColor.id);
      matchedPixels.push(matchedColor);
      pixelIndex++;
    }
    pixelGrid.push(row);
  }

  // 绘制像素化结果图
  const resultCanvas = document.createElement('canvas');
  const resultCtx = resultCanvas.getContext('2d')!;

  // 输出图片大小（每个像素放大到 10px，方便查看）
  const pixelSize = 10;
  resultCanvas.width = gridSize * pixelSize;
  resultCanvas.height = gridSize * pixelSize;

  // 绘制每个像素
  for (let y = 0; y < gridSize; y++) {
    for (let x = 0; x < gridSize; x++) {
      const colorId = pixelGrid[y][x];
      const color = colorMap.get(colorId) || palette[0];
      resultCtx.fillStyle = color.hex;
      resultCtx.fillRect(x * pixelSize, y * pixelSize, pixelSize, pixelSize);
    }
  }

  // 绘制网格线
  resultCtx.strokeStyle = 'rgba(0, 0, 0, 0.1)';
  resultCtx.lineWidth = 0.5;
  for (let i = 0; i <= gridSize; i++) {
    // 水平线
    resultCtx.beginPath();
    resultCtx.moveTo(0, i * pixelSize);
    resultCtx.lineTo(gridSize * pixelSize, i * pixelSize);
    resultCtx.stroke();
    // 垂直线
    resultCtx.beginPath();
    resultCtx.moveTo(i * pixelSize, 0);
    resultCtx.lineTo(i * pixelSize, gridSize * pixelSize);
    resultCtx.stroke();
  }

  // 生成 BOM
  const bom: BOMItem[] = colorStats.map((stat) => ({
    id: stat.color.id,
    name: stat.color.name,
    hex: stat.color.hex,
    count: stat.count,
  }));

  return {
    imageDataUrl: resultCanvas.toDataURL('image/png'),
    pixelGrid,
    bom,
    totalCount: gridSize * gridSize,
  };
}

/**
 * 简化版像素化（不绘制网格线，用于预览）
 */
export async function pixelateImageSimple(
  imageDataUrl: string,
  gridSize: GridSize,
  palette: Color[]
): Promise<string> {
  const result = await pixelateImage(imageDataUrl, gridSize, palette);
  return result.imageDataUrl;
}
