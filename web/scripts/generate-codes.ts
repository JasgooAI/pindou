/**
 * 激活码生成器
 *
 * 用法:
 *   npx ts-node scripts/generate-codes.ts [数量] [积分]
 *
 * 示例:
 *   npx ts-node scripts/generate-codes.ts 10 5     # 生成 10 个激活码，每个 5 积分
 *   npx ts-node scripts/generate-codes.ts 1 10    # 生成 1 个激活码，10 积分
 */

import { createUser, getUserByCode } from '../src/lib/db';

/**
 * 生成随机字符串
 */
function randomString(length: number): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // 排除容易混淆的字符 I/1, O/0
  let result = '';
  for (let i = 0; i < length; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
}

/**
 * 生成激活码
 * 格式: PINDOU-XXXX-XXXX
 */
function generateCode(): string {
  return `PINDOU-${randomString(4)}-${randomString(4)}`;
}

/**
 * 批量生成激活码
 */
function generateCodes(count: number, credits: number): string[] {
  const codes: string[] = [];
  const maxAttempts = count * 10; // 防止无限循环
  let attempts = 0;

  while (codes.length < count && attempts < maxAttempts) {
    const code = generateCode();

    // 检查是否已存在
    const existing = getUserByCode(code);
    if (!existing) {
      // 创建用户
      createUser(code, credits);
      codes.push(code);
      console.log(`✓ ${code} (${credits} 积分)`);
    }

    attempts++;
  }

  return codes;
}

// 主程序
function main() {
  const args = process.argv.slice(2);
  const count = parseInt(args[0]) || 1;
  const credits = parseInt(args[1]) || 5;

  console.log(`\n🧩 饭饭拼豆 - 激活码生成器\n`);
  console.log(`生成数量: ${count}`);
  console.log(`每码积分: ${credits}`);
  console.log(`----------------------------\n`);

  const codes = generateCodes(count, credits);

  console.log(`\n----------------------------`);
  console.log(`✅ 成功生成 ${codes.length} 个激活码\n`);

  // 输出纯文本列表（方便复制）
  if (codes.length > 0) {
    console.log(`激活码列表：`);
    console.log(codes.join('\n'));
  }
}

main();
