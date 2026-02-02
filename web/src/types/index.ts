// 色板相关类型
export interface Color {
  id: string;
  name: string;
  hex: string;
  rgb: [number, number, number];
}

export interface Palette {
  brand: string;
  variant: string;
  colors: Color[];
}

export interface PaletteMeta {
  brand: string;
  variants: string[];
  files: string[];
}

// 用户相关类型
export interface User {
  id: string; // 激活码
  credits: number;
  totalGenerated: number;
  isVip: boolean;
  vipExpireAt?: string;
  orderId?: string;
  createdAt: string;
  lastActiveAt: string;
}

// 生成相关类型
export type Scene = 'pet' | 'couple' | 'idol';
export type GridSize = 29 | 39 | 49;

export interface GenerateRequest {
  image: string; // base64
  scene: Scene;
  gridSize: GridSize;
  palette: {
    brand: string;
    variant: string;
  };
}

export interface BOMItem {
  id: string;
  name: string;
  hex: string;
  count: number;
}

export interface GenerateResult {
  pixelImage: string; // base64
  bom: BOMItem[];
  totalCount: number;
}

// API 响应类型
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

// 场景模板配置
export interface SceneConfig {
  id: Scene;
  label: string;
  icon: string;
  prompt: string;
  defaultGridSize: GridSize;
  defaultPalette: {
    brand: string;
    variant: string;
  };
}

// 错误码
export type ErrorCode =
  | 'INVALID_CODE'
  | 'INSUFFICIENT_CREDITS'
  | 'CONTENT_VIOLATION'
  | 'API_ERROR'
  | 'UPLOAD_ERROR'
  | 'INVALID_FORMAT'
  | 'FILE_TOO_LARGE';
