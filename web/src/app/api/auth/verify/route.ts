import { NextRequest, NextResponse } from 'next/server';

// 开发阶段 mock 数据
// TODO: Phase 6 时替换为真实数据库查询
const MOCK_USERS: Record<string, { credits: number; isVip: boolean; totalGenerated: number }> = {
  'PINDOU-TEST-0001': { credits: 5, isVip: false, totalGenerated: 0 },
  'PINDOU-TEST-0002': { credits: 10, isVip: true, totalGenerated: 5 },
  'PINDOU-DEMO-1234': { credits: 3, isVip: false, totalGenerated: 2 },
};

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { code } = body;

    if (!code) {
      return NextResponse.json({ success: false, error: 'MISSING_CODE', message: '请提供激活码' }, { status: 400 });
    }

    // 验证激活码格式
    const codePattern = /^PINDOU-[A-Z0-9]{4}-[A-Z0-9]{4}$/;
    if (!codePattern.test(code)) {
      return NextResponse.json(
        { success: false, error: 'INVALID_FORMAT', message: '激活码格式不正确' },
        { status: 400 }
      );
    }

    // 查找用户（开发阶段使用 mock 数据）
    const userData = MOCK_USERS[code];

    if (!userData) {
      return NextResponse.json({ success: false, error: 'INVALID_CODE', message: '激活码无效或已过期' }, { status: 401 });
    }

    // 返回用户信息
    return NextResponse.json({
      success: true,
      user: {
        id: code,
        credits: userData.credits,
        totalGenerated: userData.totalGenerated,
        isVip: userData.isVip,
        createdAt: new Date().toISOString(),
        lastActiveAt: new Date().toISOString(),
      },
    });
  } catch {
    return NextResponse.json({ success: false, error: 'SERVER_ERROR', message: '服务器错误' }, { status: 500 });
  }
}
