import { NextRequest, NextResponse } from 'next/server';
import { getUserByCode, deductCreditsAndRecord } from '@/lib/storage';

/**
 * POST /api/generate
 *
 * 服务端职责：
 * 1. 验证用户和积分
 * 2. 调用 Gemini API 进行风格化（可选）
 * 3. 扣除积分并记录
 *
 * 客户端职责：
 * 1. 像素化处理（需要 Canvas）
 * 2. 色板匹配
 * 3. BOM 生成
 * 4. 水印添加
 */
export async function POST(request: NextRequest) {
  try {
    // 获取认证信息
    const authHeader = request.headers.get('Authorization');
    if (!authHeader?.startsWith('Bearer ')) {
      return NextResponse.json(
        { success: false, error: 'UNAUTHORIZED', message: '请先登录' },
        { status: 401 }
      );
    }

    const code = authHeader.slice(7);

    // 从数据库查询用户
    const user = getUserByCode(code);

    if (!user) {
      return NextResponse.json(
        { success: false, error: 'INVALID_CODE', message: '激活码无效' },
        { status: 401 }
      );
    }

    // 检查积分
    if (user.credits <= 0) {
      return NextResponse.json(
        { success: false, error: 'INSUFFICIENT_CREDITS', message: '积分不足' },
        { status: 402 }
      );
    }

    // 解析请求体
    const body = await request.json();
    const { image, scene, gridSize, palette, useAI = false } = body;

    if (!image || !scene || !gridSize || !palette) {
      return NextResponse.json(
        { success: false, error: 'INVALID_REQUEST', message: '缺少必要参数' },
        { status: 400 }
      );
    }

    let processedImage = image;

    // 如果启用 AI 且配置了 API 密钥，调用 Gemini
    if (useAI && process.env.GEMINI_API_KEY) {
      try {
        const { stylizeImageWithGemini } = await import('@/lib/gemini');

        // 提取 Base64 数据
        const base64Data = image.includes('base64,')
          ? image.split('base64,')[1]
          : image;

        processedImage = await stylizeImageWithGemini(
          base64Data,
          scene,
          process.env.GEMINI_API_KEY
        );

        // 重新添加 Data URL 前缀
        if (!processedImage.startsWith('data:')) {
          processedImage = `data:image/png;base64,${processedImage}`;
        }
      } catch (error) {
        console.error('Gemini API 调用失败:', error);
        // AI 失败不扣分，使用原图继续
        processedImage = image;
      }
    }

    // 扣除积分并记录生成
    const totalBeads = gridSize * gridSize;
    let remainingCredits: number;

    try {
      remainingCredits = deductCreditsAndRecord(
        code,
        scene,
        gridSize,
        palette.brand,
        palette.variant,
        totalBeads
      );
    } catch (error) {
      console.error('扣减积分失败:', error);
      return NextResponse.json(
        { success: false, error: 'INSUFFICIENT_CREDITS', message: '积分不足' },
        { status: 402 }
      );
    }

    // 返回处理后的图片（客户端进行像素化）
    return NextResponse.json({
      success: true,
      data: {
        processedImage,
        useAI: useAI && !!process.env.GEMINI_API_KEY,
      },
      remainingCredits,
    });
  } catch (error) {
    console.error('生成失败:', error);
    return NextResponse.json(
      { success: false, error: 'SERVER_ERROR', message: '服务器错误' },
      { status: 500 }
    );
  }
}
