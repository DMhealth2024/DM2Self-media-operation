/**
 * Cloudflare D1 数据库工具
 *
 * 在 OpenNext Cloudflare 环境下，通过当前请求上下文访问 D1 绑定。
 * 本工具封装了 D1 的键值对操作和 Schema 初始化。
 */

import { getCloudflareContext } from "@opennextjs/cloudflare";

export type D1Database = {
  prepare: (sql: string) => D1PreparedStatement;
  exec: (sql: string) => Promise<{ success: boolean }>;
  batch: (statements: D1PreparedStatement[]) => Promise<D1Result[]>;
  dump: () => Promise<ArrayBuffer>;
};

export type D1PreparedStatement = {
  bind: (...args: unknown[]) => D1PreparedStatement;
  first: <T = unknown>(col?: string) => Promise<T | null>;
  run: () => Promise<D1Result>;
  all: <T = unknown>() => Promise<D1Result<T>>;
  raw: () => Promise<unknown[][]>;
};

export type D1Result<T = unknown> = {
  success: boolean;
  meta?: {
    duration: number;
    changes: number;
    last_row_id: number;
    served_by: string;
  };
  results?: T[];
  error?: string;
};

function isValidDbKey(key: string): boolean {
  return typeof key === "string" && /^og-[a-z0-9-]+-v\d+$/i.test(key);
}

/**
 * 获取当前 Cloudflare 请求上下文中的 D1 数据库实例
 */
export async function getDB(): Promise<D1Database | null> {
  try {
    const context = await getCloudflareContext({ async: true });
    return (context?.env as unknown as { DB?: D1Database } | undefined)?.DB ?? null;
  } catch {
    return null;
  }
}

/**
 * 从 D1 读取键值对
 */
export async function getDbValue(db: D1Database, key: string) {
  if (!isValidDbKey(key)) {
    throw new Error(`无效的数据键: ${key}`);
  }

  const row = await db
    .prepare("SELECT value FROM key_value WHERE key = ?")
    .bind(key)
    .first<{ value: string }>();

  if (!row) {
    return { exists: false, value: null };
  }

  try {
    return { exists: true, value: JSON.parse(row.value) };
  } catch {
    return { exists: true, value: row.value };
  }
}

/**
 * 写入键值对到 D1
 */
export async function setDbValue(db: D1Database, key: string, value: unknown) {
  if (!isValidDbKey(key)) {
    throw new Error(`无效的数据键: ${key}`);
  }

  const jsonValue = JSON.stringify(value);

  await db
    .prepare(
      `INSERT INTO key_value (key, value, updated_at)
       VALUES (?, ?, CURRENT_TIMESTAMP)
       ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = CURRENT_TIMESTAMP`
    )
    .bind(key, jsonValue)
    .run();

  return value;
}

/**
 * 初始化数据库 Schema（仅首次部署时使用）
 */
export async function initSchema(db: D1Database) {
  const sql = `
    CREATE TABLE IF NOT EXISTS key_value (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      key TEXT UNIQUE NOT NULL,
      value TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS topics (
      id TEXT PRIMARY KEY,
      topic_code TEXT UNIQUE NOT NULL,
      title TEXT NOT NULL,
      type TEXT NOT NULL,
      audience TEXT NOT NULL,
      platforms TEXT NOT NULL,
      goal TEXT NOT NULL,
      source TEXT,
      keywords TEXT,
      reference TEXT,
      priority TEXT NOT NULL,
      status TEXT NOT NULL,
      owner TEXT,
      planned_publish_at TEXT,
      created_at TEXT NOT NULL,
      created_at_dt DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS contents (
      id TEXT PRIMARY KEY,
      topic_id TEXT NOT NULL,
      topic_code TEXT NOT NULL,
      title TEXT NOT NULL,
      outline TEXT,
      material_links TEXT,
      type TEXT NOT NULL,
      audience TEXT NOT NULL,
      platforms TEXT NOT NULL,
      goal TEXT NOT NULL,
      owner TEXT,
      collaborators TEXT,
      deadline TEXT,
      priority TEXT NOT NULL,
      status TEXT NOT NULL,
      current_step TEXT,
      progress INTEGER DEFAULT 0,
      medical_review TEXT NOT NULL,
      compliance_review TEXT NOT NULL,
      risk_tags TEXT,
      medical_opinion TEXT,
      compliance_opinion TEXT,
      publish_date TEXT,
      publish_link TEXT,
      package_ready INTEGER DEFAULT 0,
      actual_publish_time TEXT,
      metrics TEXT,
      rating TEXT,
      review_text TEXT,
      sop_template TEXT,
      steps TEXT,
      created_at_dt DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS sop_templates (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      category TEXT NOT NULL,
      version TEXT,
      scope TEXT,
      default_platforms TEXT,
      default_audience TEXT,
      article_structure TEXT,
      expression_rules TEXT,
      forbidden_expressions TEXT,
      required_quality_checks TEXT,
      persona_card TEXT NOT NULL,
      topic_card TEXT NOT NULL,
      content_sop TEXT NOT NULL,
      platform_requirements TEXT NOT NULL,
      rules TEXT,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS assets (
      id TEXT PRIMARY KEY,
      category TEXT NOT NULL,
      title TEXT NOT NULL,
      tags TEXT,
      preview TEXT,
      source_content TEXT,
      uses INTEGER DEFAULT 0,
      favorite INTEGER DEFAULT 0,
      created_at_dt DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS profile_history (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      content TEXT NOT NULL,
      style_keywords TEXT,
      profile TEXT NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS generation_records (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      platforms TEXT NOT NULL,
      results TEXT NOT NULL,
      profile_snapshot TEXT,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS publish_tasks (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      source_content_id TEXT NOT NULL,
      source_asset_id TEXT,
      cover TEXT,
      owner TEXT,
      status TEXT NOT NULL,
      created_at TEXT NOT NULL,
      failure_reason TEXT,
      retry_count INTEGER DEFAULT 0,
      versions TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS publish_records (
      id TEXT PRIMARY KEY,
      task_id TEXT NOT NULL,
      task_title TEXT NOT NULL,
      platform TEXT NOT NULL,
      publish_time TEXT NOT NULL,
      result TEXT NOT NULL,
      link TEXT,
      failure_reason TEXT,
      retry_count INTEGER DEFAULT 0
    );
  `;

  await db.exec(sql);
}