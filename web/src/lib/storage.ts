/**
 * 统一存储层
 *
 * 根据环境自动选择存储方式:
 * - 本地开发: SQLite (better-sqlite3)
 * - Vercel: 内存存储 + 环境变量预设
 *
 * 使用方法:
 * import { getUserByCode, createUser, ... } from '@/lib/storage';
 */

// 检测是否在 Vercel 环境
const isVercel = process.env.VERCEL === '1' || process.env.VERCEL_ENV !== undefined;

// 动态导入存储模块
let storageModule: typeof import('./db') | typeof import('./db-vercel');

if (isVercel) {
  // Vercel 环境使用内存存储
  storageModule = require('./db-vercel');
} else {
  // 本地环境使用 SQLite
  try {
    storageModule = require('./db');
  } catch {
    // 如果 SQLite 加载失败（比如在某些环境），回退到内存存储
    console.warn('SQLite 加载失败，使用内存存储');
    storageModule = require('./db-vercel');
  }
}

// 导出所有函数
export const {
  getDb,
  closeDb,
  getUserByCode,
  createUser,
  updateUserCredits,
  deductCreditsAndRecord,
  addUserCredits,
  setUserVip,
  getUserGenerations,
  getUserStats,
} = storageModule;

// 导出类型
export type { DbUser } from './db';
