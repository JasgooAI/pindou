import type { Scene, GridSize, GenerateResult, Color } from '@/types';
import { pixelateImage } from './pixelate';
import { addWatermark } from './watermark';
import { getPalette } from './palette';

/**
 * 生成配置
 */
export interface GenerateConfig {
  image: string; // Data URL
  scene: Scene;
  gridSize: GridSize;
  paletteBrand: string;
  paletteVariant: string;
  useAI?: boolean;
  isVip?: boolean;
}

/**
 * 完整的图纸生成流程
 * 1. 调用服务端 API（验证、AI 风格化）
 * 2. 加载色板数据
 * 3. 像素化 + 色板匹配
 * 4. 添加水印（非 VIP）
 * 5. 返回结果
 */
export async function generatePattern(
  config: GenerateConfig,
  authCode: string,
  onProgress?: (step: string) => void
): Promise<{ result: GenerateResult; remainingCredits: number }> {
  const { image, scene, gridSize, paletteBrand, paletteVariant, useAI = false, isVip = false } = config;

  // Step 1: 调用服务端 API
  onProgress?.('正在验证...');

  const apiResponse = await fetch('/api/generate', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${authCode}`,
    },
    body: JSON.stringify({
      image,
      scene,
      gridSize,
      palette: { brand: paletteBrand, variant: paletteVariant },
      useAI,
    }),
  });

  const apiData = await apiResponse.json();

  if (!apiData.success) {
    throw new Error(apiData.message || '生成失败');
  }

  const processedImage = apiData.data.processedImage || image;

  // Step 2: 加载色板数据
  onProgress?.('加载色板...');

  const palette = await getPalette(paletteBrand, paletteVariant);

  // Step 3: 像素化 + 色板匹配
  onProgress?.('像素化处理...');

  const pixelResult = await pixelateImage(processedImage, gridSize, palette);

  // Step 4: 添加水印（非 VIP）
  let finalImage = pixelResult.imageDataUrl;

  if (!isVip) {
    onProgress?.('添加水印...');
    finalImage = await addWatermark(pixelResult.imageDataUrl);
  }

  // Step 5: 返回结果
  onProgress?.('完成!');

  return {
    result: {
      pixelImage: finalImage,
      bom: pixelResult.bom,
      totalCount: pixelResult.totalCount,
    },
    remainingCredits: apiData.remainingCredits,
  };
}

/**
 * 仅本地处理（不调用 API，用于预览）
 */
export async function generatePatternLocal(
  image: string,
  gridSize: GridSize,
  paletteBrand: string,
  paletteVariant: string
): Promise<GenerateResult> {
  // 加载色板
  const palette = await getPalette(paletteBrand, paletteVariant);

  // 像素化
  const pixelResult = await pixelateImage(image, gridSize, palette);

  // 添加水印
  const finalImage = await addWatermark(pixelResult.imageDataUrl);

  return {
    pixelImage: finalImage,
    bom: pixelResult.bom,
    totalCount: pixelResult.totalCount,
  };
}
