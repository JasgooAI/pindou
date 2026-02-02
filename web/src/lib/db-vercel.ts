/**
 * Vercel 兼容的数据存储层
 *
 * Vercel serverless 环境不支持本地 SQLite 文件持久化
 * 这个模块提供一个基于内存 + 环境变量的简化存储方案
 *
 * 生产环境建议升级到:
 * - Turso (SQLite edge database)
 * - Vercel Postgres
 * - Vercel KV
 */

import type { DbUser } from './db';

// 内存存储
const memoryStore = new Map<string, DbUser>();
const generationStore = new Map<string, unknown[]>();

// 从环境变量加载预设激活码
// 格式: PRESET_CODES=CODE1:5,CODE2:10,CODE3:5 (激活码:积分)
function loadPresetCodes(): void {
  const presetCodes = process.env.PRESET_CODES || '';
  if (!presetCodes) return;

  const codes = presetCodes.split(',');
  for (const entry of codes) {
    const [code, credits] = entry.trim().split(':');
    if (code && !memoryStore.has(code)) {
      memoryStore.set(code, {
        id: code,
        credits: parseInt(credits) || 5,
        total_generated: 0,
        is_vip: 0,
        vip_expire_at: null,
        order_id: null,
        created_at: new Date().toISOString(),
        last_active_at: new Date().toISOString(),
      });
    }
  }
}

// 初始化
let initialized = false;
function ensureInitialized() {
  if (!initialized) {
    loadPresetCodes();
    initialized = true;
  }
}

/**
 * 根据激活码查询用户
 */
export function getUserByCode(code: string): DbUser | null {
  ensureInitialized();
  return memoryStore.get(code) || null;
}

/**
 * 创建新用户（激活码）
 */
export function createUser(
  code: string,
  credits: number = 5,
  orderId?: string
): DbUser {
  ensureInitialized();

  const user: DbUser = {
    id: code,
    credits,
    total_generated: 0,
    is_vip: 0,
    vip_expire_at: null,
    order_id: orderId || null,
    created_at: new Date().toISOString(),
    last_active_at: new Date().toISOString(),
  };

  memoryStore.set(code, user);
  return user;
}

/**
 * 更新用户积分
 */
export function updateUserCredits(code: string, credits: number): void {
  ensureInitialized();

  const user = memoryStore.get(code);
  if (user) {
    user.credits = credits;
    user.last_active_at = new Date().toISOString();
  }
}

/**
 * 扣减用户积分并记录生成
 */
export function deductCreditsAndRecord(
  code: string,
  scene: string,
  gridSize: number,
  paletteBrand: string,
  paletteVariant: string,
  totalBeads: number
): number {
  ensureInitialized();

  const user = memoryStore.get(code);
  if (!user || user.credits <= 0) {
    throw new Error('积分不足');
  }

  user.credits -= 1;
  user.total_generated += 1;
  user.last_active_at = new Date().toISOString();

  // 记录生成历史
  const genId = `gen_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  const generations = generationStore.get(code) || [];
  generations.push({
    id: genId,
    user_id: code,
    scene,
    grid_size: gridSize,
    palette_brand: paletteBrand,
    palette_variant: paletteVariant,
    total_beads: totalBeads,
    created_at: new Date().toISOString(),
  });
  generationStore.set(code, generations);

  return user.credits;
}

/**
 * 给用户添加积分
 */
export function addUserCredits(code: string, amount: number): number {
  ensureInitialized();

  const user = memoryStore.get(code);
  if (!user) {
    throw new Error('用户不存在');
  }

  user.credits += amount;
  return user.credits;
}

/**
 * 设置用户 VIP 状态
 */
export function setUserVip(code: string, expireAt: Date): void {
  ensureInitialized();

  const user = memoryStore.get(code);
  if (user) {
    user.is_vip = 1;
    user.vip_expire_at = expireAt.toISOString();
  }
}

/**
 * 获取用户生成记录
 */
export function getUserGenerations(code: string, limit: number = 20) {
  ensureInitialized();

  const generations = generationStore.get(code) || [];
  return generations.slice(-limit).reverse();
}

/**
 * 获取所有用户统计
 */
export function getUserStats() {
  ensureInitialized();

  let totalUsers = 0;
  let totalGenerations = 0;
  let vipUsers = 0;

  for (const user of memoryStore.values()) {
    totalUsers++;
    totalGenerations += user.total_generated;
    if (user.is_vip === 1) vipUsers++;
  }

  return { total_users: totalUsers, total_generations: totalGenerations, vip_users: vipUsers };
}

// 空操作（兼容接口）
export function getDb() {
  return null;
}

export function closeDb() {
  // no-op
}
