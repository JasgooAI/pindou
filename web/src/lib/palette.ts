import type { Color, PaletteMeta } from '@/types';

// 色板数据基础路径（public 目录）
const PALETTE_BASE_URL = '/data/palettes';

// 获取色板索引
export async function getPaletteIndex(): Promise<{
  version: string;
  lastUpdated: string;
  totalBrands: number;
  palettes: PaletteMeta[];
}> {
  const response = await fetch(`${PALETTE_BASE_URL}/index.json`);
  if (!response.ok) {
    throw new Error('Failed to fetch palette index');
  }
  return response.json();
}

// 获取指定品牌和规格的色板数据
export async function getPalette(brand: string, variant: string): Promise<Color[]> {
  // 根据品牌和规格确定文件名
  let filename: string;

  if (brand === 'MARD') {
    if (variant === '全色' || variant === 'full') {
      filename = 'mard.json';
    } else {
      filename = `mard-${variant}.json`;
    }
  } else if (brand === 'DMC') {
    filename = 'dmc.json';
  } else {
    // COCO、漫漫、盼盼、咪小窝 直接使用品牌名
    filename = `${brand}.json`;
  }

  const response = await fetch(`${PALETTE_BASE_URL}/${filename}`);
  if (!response.ok) {
    throw new Error(`Failed to fetch palette: ${brand} ${variant}`);
  }

  const data = await response.json();

  // 统一返回 colors 数组
  return data.colors || data;
}

// 获取品牌对应的可用规格列表
export function getBrandVariants(brand: string): string[] {
  switch (brand) {
    case 'MARD':
      return ['24', '48', '72', '96', '120', '144', '全色'];
    case 'COCO':
    case '漫漫':
    case '盼盼':
    case '咪小窝':
    case 'DMC':
      return ['全色'];
    default:
      return ['全色'];
  }
}

// 获取品牌显示名称
export function getBrandDisplayName(brand: string): string {
  const names: Record<string, string> = {
    MARD: 'MARD',
    COCO: 'COCO',
    漫漫: '漫漫',
    盼盼: '盼盼',
    咪小窝: '咪小窝',
    DMC: 'DMC (十字绣)',
  };
  return names[brand] || brand;
}
