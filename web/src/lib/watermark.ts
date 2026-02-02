/**
 * 水印配置
 */
interface WatermarkConfig {
  /** Logo 文字 */
  logoText: string;
  /** 底部文字 */
  bottomText: string;
  /** Logo 大小 */
  logoSize: number;
  /** 底部条高度 */
  bottomBarHeight: number;
  /** 透明度 */
  opacity: number;
}

const DEFAULT_CONFIG: WatermarkConfig = {
  logoText: '🧩',
  bottomText: '由 pindou.lol 生成',
  logoSize: 30,
  bottomBarHeight: 24,
  opacity: 0.8,
};

/**
 * 从 Data URL 加载图片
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
 * 添加水印到图片
 * @param imageDataUrl 原始图片 Data URL
 * @param config 水印配置
 * @returns 添加水印后的图片 Data URL
 */
export async function addWatermark(
  imageDataUrl: string,
  config: Partial<WatermarkConfig> = {}
): Promise<string> {
  const cfg = { ...DEFAULT_CONFIG, ...config };

  // 加载原图
  const img = await loadImage(imageDataUrl);

  // 创建 Canvas
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d')!;

  // 设置 Canvas 大小（原图大小 + 底部条）
  canvas.width = img.width;
  canvas.height = img.height + cfg.bottomBarHeight;

  // 绘制原图
  ctx.drawImage(img, 0, 0);

  // 绘制左上角 Logo
  ctx.save();
  ctx.globalAlpha = cfg.opacity;

  // Logo 背景
  ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
  const logoPadding = 6;
  const logoWidth = cfg.logoSize + logoPadding * 2;
  const logoHeight = cfg.logoSize + logoPadding * 2;
  ctx.beginPath();
  ctx.roundRect(8, 8, logoWidth, logoHeight, 6);
  ctx.fill();

  // Logo 文字
  ctx.font = `${cfg.logoSize}px sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#000000';
  ctx.fillText(cfg.logoText, 8 + logoWidth / 2, 8 + logoHeight / 2);

  ctx.restore();

  // 绘制底部条
  ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
  ctx.fillRect(0, img.height, canvas.width, cfg.bottomBarHeight);

  // 底部文字
  ctx.font = '12px -apple-system, BlinkMacSystemFont, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffffff';
  ctx.fillText(cfg.bottomText, canvas.width / 2, img.height + cfg.bottomBarHeight / 2);

  return canvas.toDataURL('image/png');
}

/**
 * 添加简单角标水印（不增加图片高度）
 */
export async function addCornerWatermark(
  imageDataUrl: string,
  text: string = 'pindou.lol'
): Promise<string> {
  const img = await loadImage(imageDataUrl);

  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d')!;

  canvas.width = img.width;
  canvas.height = img.height;

  // 绘制原图
  ctx.drawImage(img, 0, 0);

  // 右下角水印
  ctx.save();
  ctx.globalAlpha = 0.7;

  // 背景
  const padding = 6;
  ctx.font = '11px -apple-system, BlinkMacSystemFont, sans-serif';
  const textWidth = ctx.measureText(text).width;
  const bgWidth = textWidth + padding * 2;
  const bgHeight = 18;

  ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
  ctx.beginPath();
  ctx.roundRect(canvas.width - bgWidth - 8, canvas.height - bgHeight - 8, bgWidth, bgHeight, 4);
  ctx.fill();

  // 文字
  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'right';
  ctx.textBaseline = 'bottom';
  ctx.fillText(text, canvas.width - 8 - padding, canvas.height - 8 - 3);

  ctx.restore();

  return canvas.toDataURL('image/png');
}

/**
 * 生成带编号的像素图（用于实际制作参考）
 */
export async function addGridNumbers(
  imageDataUrl: string,
  gridSize: number,
  pixelGrid: string[][],
  pixelSize: number = 10
): Promise<string> {
  const img = await loadImage(imageDataUrl);

  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d')!;

  // 增加边距用于显示行列号
  const margin = 20;
  canvas.width = img.width + margin;
  canvas.height = img.height + margin;

  // 白色背景
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // 绘制原图（偏移 margin）
  ctx.drawImage(img, margin, margin);

  // 绘制行号
  ctx.font = '9px monospace';
  ctx.fillStyle = '#666666';
  ctx.textAlign = 'right';
  ctx.textBaseline = 'middle';

  for (let y = 0; y < gridSize; y++) {
    ctx.fillText(
      String(y + 1),
      margin - 4,
      margin + y * pixelSize + pixelSize / 2
    );
  }

  // 绘制列号
  ctx.textAlign = 'center';
  ctx.textBaseline = 'bottom';

  for (let x = 0; x < gridSize; x++) {
    ctx.fillText(
      String(x + 1),
      margin + x * pixelSize + pixelSize / 2,
      margin - 4
    );
  }

  return canvas.toDataURL('image/png');
}
