import { SCENE_CONFIGS } from './constants';
import type { Scene } from '@/types';

/**
 * Gemini API 配置
 * 使用 yunwu.ai 作为中转服务
 */
const GEMINI_CONFIG = {
  baseUrl: process.env.GEMINI_BASE_URL || 'https://yunwu.ai/v1',
  model: process.env.GEMINI_MODEL || 'gemini-2.0-flash-exp',
};

/**
 * 调用 Gemini API 进行图片风格化
 * @param imageBase64 图片 Base64（不含 data:image 前缀）
 * @param scene 场景类型
 * @param apiKey API 密钥
 * @returns 风格化后的图片 Base64
 */
export async function stylizeImageWithGemini(
  imageBase64: string,
  scene: Scene,
  apiKey: string
): Promise<string> {
  const sceneConfig = SCENE_CONFIGS[scene];

  const response = await fetch(`${GEMINI_CONFIG.baseUrl}/chat/completions`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: GEMINI_CONFIG.model,
      messages: [
        {
          role: 'user',
          content: [
            {
              type: 'text',
              text: sceneConfig.prompt,
            },
            {
              type: 'image_url',
              image_url: {
                url: `data:image/jpeg;base64,${imageBase64}`,
              },
            },
          ],
        },
      ],
      max_tokens: 4096,
    }),
  });

  if (!response.ok) {
    const error = await response.text();
    console.error('Gemini API error:', error);
    throw new Error(`Gemini API 调用失败: ${response.status}`);
  }

  const data = await response.json();

  // 解析响应，提取生成的图片
  // 注意：Gemini 的图片生成响应格式可能需要根据实际 API 调整
  const content = data.choices?.[0]?.message?.content;

  if (!content) {
    throw new Error('Gemini API 返回空内容');
  }

  // 如果返回的是文本（描述），说明没有生成图片
  // 这种情况下返回原图
  if (typeof content === 'string' && !content.startsWith('data:image')) {
    console.warn('Gemini 返回文本而非图片，使用原图');
    return imageBase64;
  }

  // 提取 Base64 图片数据
  if (typeof content === 'string' && content.includes('base64,')) {
    return content.split('base64,')[1];
  }

  // 如果是数组格式（多模态响应）
  if (Array.isArray(content)) {
    for (const item of content) {
      if (item.type === 'image' && item.image_url?.url) {
        const url = item.image_url.url;
        if (url.includes('base64,')) {
          return url.split('base64,')[1];
        }
      }
    }
  }

  // 无法提取图片，返回原图
  console.warn('无法从 Gemini 响应中提取图片，使用原图');
  return imageBase64;
}

/**
 * 使用 Gemini Imagen 进行图片编辑
 * 这是另一种调用方式，直接生成像素风格图片
 */
export async function generatePixelArtWithGemini(
  imageBase64: string,
  scene: Scene,
  gridSize: number,
  apiKey: string
): Promise<string> {
  const sceneConfig = SCENE_CONFIGS[scene];

  const prompt = `${sceneConfig.prompt}

重要要求：
- 输出尺寸必须是 ${gridSize}x${gridSize} 像素
- 每个像素必须是纯色，没有渐变
- 颜色数量限制在 50 种以内
- 保持主体清晰可辨认
- 背景尽量简洁`;

  const response = await fetch(`${GEMINI_CONFIG.baseUrl}/chat/completions`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: GEMINI_CONFIG.model,
      messages: [
        {
          role: 'user',
          content: [
            {
              type: 'text',
              text: prompt,
            },
            {
              type: 'image_url',
              image_url: {
                url: `data:image/jpeg;base64,${imageBase64}`,
              },
            },
          ],
        },
      ],
      max_tokens: 4096,
    }),
  });

  if (!response.ok) {
    throw new Error(`Gemini API 调用失败: ${response.status}`);
  }

  const data = await response.json();
  const content = data.choices?.[0]?.message?.content;

  // 同样的图片提取逻辑
  if (typeof content === 'string' && content.includes('base64,')) {
    return content.split('base64,')[1];
  }

  return imageBase64;
}

/**
 * 检查是否配置了 Gemini API
 */
export function isGeminiConfigured(): boolean {
  return !!process.env.GEMINI_API_KEY;
}
