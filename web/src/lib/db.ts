import Database from 'better-sqlite3';
import path from 'path';

// 数据库文件路径
const DB_PATH = process.env.DATABASE_PATH || path.join(process.cwd(), 'data', 'pindou.db');

// 单例数据库连接
let db: Database.Database | null = null;

/**
 * 获取数据库连接
 */
export function getDb(): Database.Database {
  if (!db) {
    // 确保数据目录存在
    const fs = require('fs');
    const dir = path.dirname(DB_PATH);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }

    db = new Database(DB_PATH);

    // 启用 WAL 模式提升性能
    db.pragma('journal_mode = WAL');

    // 初始化表结构
    initTables(db);
  }

  return db;
}

/**
 * 初始化数据库表
 */
function initTables(db: Database.Database) {
  // 用户表
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      credits INTEGER NOT NULL DEFAULT 5,
      total_generated INTEGER NOT NULL DEFAULT 0,
      is_vip INTEGER NOT NULL DEFAULT 0,
      vip_expire_at TEXT,
      order_id TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      last_active_at TEXT NOT NULL DEFAULT (datetime('now'))
    )
  `);

  // 生成记录表
  db.exec(`
    CREATE TABLE IF NOT EXISTS generations (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      scene TEXT NOT NULL,
      grid_size INTEGER NOT NULL,
      palette_brand TEXT NOT NULL,
      palette_variant TEXT NOT NULL,
      total_beads INTEGER NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (user_id) REFERENCES users(id)
    )
  `);

  // 创建索引
  db.exec(`
    CREATE INDEX IF NOT EXISTS idx_generations_user_id ON generations(user_id);
    CREATE INDEX IF NOT EXISTS idx_users_order_id ON users(order_id);
  `);
}

/**
 * 关闭数据库连接
 */
export function closeDb() {
  if (db) {
    db.close();
    db = null;
  }
}

// ==================== 用户操作 ====================

export interface DbUser {
  id: string;
  credits: number;
  total_generated: number;
  is_vip: number;
  vip_expire_at: string | null;
  order_id: string | null;
  created_at: string;
  last_active_at: string;
}

/**
 * 根据激活码查询用户
 */
export function getUserByCode(code: string): DbUser | null {
  const db = getDb();
  const stmt = db.prepare('SELECT * FROM users WHERE id = ?');
  return stmt.get(code) as DbUser | null;
}

/**
 * 创建新用户（激活码）
 */
export function createUser(
  code: string,
  credits: number = 5,
  orderId?: string
): DbUser {
  const db = getDb();
  const stmt = db.prepare(`
    INSERT INTO users (id, credits, order_id)
    VALUES (?, ?, ?)
  `);
  stmt.run(code, credits, orderId || null);
  return getUserByCode(code)!;
}

/**
 * 更新用户积分
 */
export function updateUserCredits(code: string, credits: number): void {
  const db = getDb();
  const stmt = db.prepare(`
    UPDATE users SET credits = ?, last_active_at = datetime('now')
    WHERE id = ?
  `);
  stmt.run(credits, code);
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
  const db = getDb();

  // 使用事务确保原子性
  const transaction = db.transaction(() => {
    // 获取当前积分
    const user = getUserByCode(code);
    if (!user || user.credits <= 0) {
      throw new Error('积分不足');
    }

    const newCredits = user.credits - 1;

    // 更新用户积分和生成次数
    const updateStmt = db.prepare(`
      UPDATE users
      SET credits = ?, total_generated = total_generated + 1, last_active_at = datetime('now')
      WHERE id = ?
    `);
    updateStmt.run(newCredits, code);

    // 记录生成历史
    const genId = `gen_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
    const insertStmt = db.prepare(`
      INSERT INTO generations (id, user_id, scene, grid_size, palette_brand, palette_variant, total_beads)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `);
    insertStmt.run(genId, code, scene, gridSize, paletteBrand, paletteVariant, totalBeads);

    return newCredits;
  });

  return transaction() as number;
}

/**
 * 给用户添加积分
 */
export function addUserCredits(code: string, amount: number): number {
  const db = getDb();
  const user = getUserByCode(code);
  if (!user) {
    throw new Error('用户不存在');
  }

  const newCredits = user.credits + amount;
  updateUserCredits(code, newCredits);
  return newCredits;
}

/**
 * 设置用户 VIP 状态
 */
export function setUserVip(code: string, expireAt: Date): void {
  const db = getDb();
  const stmt = db.prepare(`
    UPDATE users SET is_vip = 1, vip_expire_at = ?
    WHERE id = ?
  `);
  stmt.run(expireAt.toISOString(), code);
}

/**
 * 获取用户生成记录
 */
export function getUserGenerations(code: string, limit: number = 20) {
  const db = getDb();
  const stmt = db.prepare(`
    SELECT * FROM generations
    WHERE user_id = ?
    ORDER BY created_at DESC
    LIMIT ?
  `);
  return stmt.all(code, limit);
}

/**
 * 获取所有用户统计
 */
export function getUserStats() {
  const db = getDb();
  const stmt = db.prepare(`
    SELECT
      COUNT(*) as total_users,
      SUM(total_generated) as total_generations,
      SUM(CASE WHEN is_vip = 1 THEN 1 ELSE 0 END) as vip_users
    FROM users
  `);
  return stmt.get();
}
