import { NextRequest, NextResponse } from 'next/server';
import { getUserByCode, getUserGenerations } from '@/lib/storage';

/**
 * GET /api/user
 * 获取当前用户信息
 */
export async function GET(request: NextRequest) {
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

    // 检查 VIP 是否过期
    let isVip = user.is_vip === 1;
    if (isVip && user.vip_expire_at) {
      const expireAt = new Date(user.vip_expire_at);
      if (expireAt < new Date()) {
        isVip = false;
      }
    }

    // 获取最近生成记录
    const recentGenerations = getUserGenerations(code, 10);

    return NextResponse.json({
      success: true,
      user: {
        id: user.id,
        credits: user.credits,
        totalGenerated: user.total_generated,
        isVip,
        vipExpireAt: user.vip_expire_at,
        createdAt: user.created_at,
        lastActiveAt: user.last_active_at,
      },
      recentGenerations,
    });
  } catch (error) {
    console.error('获取用户信息失败:', error);
    return NextResponse.json(
      { success: false, error: 'SERVER_ERROR', message: '服务器错误' },
      { status: 500 }
    );
  }
}
