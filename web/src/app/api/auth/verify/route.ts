import { NextRequest, NextResponse } from 'next/server';
import { getUserByCode, createUser } from '@/lib/storage';

// 激活码格式正则
const CODE_PATTERN = /^PINDOU-[A-Z0-9]{4}-[A-Z0-9]{4}$/;

// 开发环境测试码（生产环境应移除）
const DEV_TEST_CODES: Record<string, { credits: number; isVip: boolean }> = {
  'PINDOU-TEST-0001': { credits: 5, isVip: false },
  'PINDOU-TEST-0002': { credits: 10, isVip: true },
  'PINDOU-DEMO-1234': { credits: 3, isVip: false },
};

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { code } = body;

    if (!code) {
      return NextResponse.json(
        { success: false, error: 'MISSING_CODE', message: '请提供激活码' },
        { status: 400 }
      );
    }

    // 验证激活码格式
    if (!CODE_PATTERN.test(code)) {
      return NextResponse.json(
        { success: false, error: 'INVALID_FORMAT', message: '激活码格式不正确' },
        { status: 400 }
      );
    }

    // 开发环境：检查测试码
    if (process.env.NODE_ENV === 'development' && DEV_TEST_CODES[code]) {
      const testUser = DEV_TEST_CODES[code];

      // 尝试从数据库获取，如果不存在则创建
      let dbUser = getUserByCode(code);
      if (!dbUser) {
        dbUser = createUser(code, testUser.credits);
      }

      return NextResponse.json({
        success: true,
        user: {
          id: dbUser.id,
          credits: dbUser.credits,
          totalGenerated: dbUser.total_generated,
          isVip: dbUser.is_vip === 1 || testUser.isVip,
          createdAt: dbUser.created_at,
          lastActiveAt: dbUser.last_active_at,
        },
      });
    }

    // 从数据库查询用户
    const user = getUserByCode(code);

    if (!user) {
      return NextResponse.json(
        { success: false, error: 'INVALID_CODE', message: '激活码无效或未激活' },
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

    // 返回用户信息
    return NextResponse.json({
      success: true,
      user: {
        id: user.id,
        credits: user.credits,
        totalGenerated: user.total_generated,
        isVip,
        createdAt: user.created_at,
        lastActiveAt: user.last_active_at,
      },
    });
  } catch (error) {
    console.error('验证失败:', error);
    return NextResponse.json(
      { success: false, error: 'SERVER_ERROR', message: '服务器错误' },
      { status: 500 }
    );
  }
}
