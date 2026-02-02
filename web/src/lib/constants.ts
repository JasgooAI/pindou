import type { Scene, SceneConfig, GridSize } from '@/types';

// 场景模板配置
export const SCENE_CONFIGS: Record<Scene, SceneConfig> = {
  pet: {
    id: 'pet',
    label: '宠物',
    icon: '🐱',
    prompt: `将这张宠物照片转换为可爱的像素艺术风格。
要求：
- Q萌可爱的风格
- 大眼睛、圆润的轮廓
- 简化细节，保留特征
- 适合拼豆制作的清晰像素
- 背景简洁或透明`,
    defaultGridSize: 29,
    defaultPalette: { brand: 'MARD', variant: '48' },
  },
  couple: {
    id: 'couple',
    label: '情侣',
    icon: '💑',
    prompt: `将这张情侣照片转换为温馨的像素艺术风格。
要求：
- 温馨甜蜜的氛围
- 简约浪漫的风格
- 人物特征清晰可辨
- 适合拼豆制作的清晰像素
- 背景简洁`,
    defaultGridSize: 39,
    defaultPalette: { brand: 'MARD', variant: '72' },
  },
  idol: {
    id: 'idol',
    label: '偶像',
    icon: '⭐',
    prompt: `将这张人物照片转换为精致的像素艺术风格。
要求：
- 高还原度
- 细节丰富
- 人物特征精准
- 适合拼豆制作的清晰像素
- 背景简洁或透明`,
    defaultGridSize: 49,
    defaultPalette: { brand: 'MARD', variant: '120' },
  },
};

// 网格尺寸配置
export const GRID_SIZES: { value: GridSize; label: string; description: string }[] = [
  { value: 29, label: '小板 29×29', description: '约 5cm × 5cm，适合钥匙扣、小挂件' },
  { value: 39, label: '中板 39×39', description: '约 7cm × 7cm，适合杯垫、摆件' },
  { value: 49, label: '大板 49×49', description: '约 9cm × 9cm，适合相框、装饰画' },
];

// 色板品牌配置
export const PALETTE_BRANDS = [
  { value: 'MARD', label: 'MARD', variants: ['24', '48', '72', '96', '120', '144', '全色'] },
  { value: 'COCO', label: 'COCO', variants: ['全色'] },
  { value: '漫漫', label: '漫漫', variants: ['全色'] },
  { value: '盼盼', label: '盼盼', variants: ['全色'] },
  { value: '咪小窝', label: '咪小窝', variants: ['全色'] },
  { value: 'DMC', label: 'DMC (十字绣)', variants: ['全色'] },
];

// 文件限制
export const FILE_LIMITS = {
  maxSize: 5 * 1024 * 1024, // 5MB
  acceptedTypes: ['image/jpeg', 'image/jpg', 'image/png'],
  acceptedExtensions: ['.jpg', '.jpeg', '.png'],
};

// API 配置
export const API_CONFIG = {
  generateTimeout: 30000, // 30秒
  maxRetries: 1,
};

// 激活码格式
export const ACTIVATION_CODE_PATTERN = /^PINDOU-[A-Z0-9]{4}-[A-Z0-9]{4}$/;
