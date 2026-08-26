-- Cloudflare D1 数据库初始化 SQL
-- 运营中控台 - 自媒体运营数据存储

-- 存储键值对数据（原 local-db 功能）
CREATE TABLE IF NOT EXISTS key_value (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    key TEXT UNIQUE NOT NULL,
    value TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_key ON key_value(key);

-- 主题选题表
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

CREATE INDEX IF NOT EXISTS idx_topic_status ON topics(status);
CREATE INDEX IF NOT EXISTS idx_topic_code ON topics(topic_code);

-- 内容看板表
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

CREATE INDEX IF NOT EXISTS idx_content_topic ON contents(topic_id);
CREATE INDEX IF NOT EXISTS idx_content_status ON contents(status);

-- 内容 SOP 模板表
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

CREATE INDEX IF NOT EXISTS idx_template_category ON sop_templates(category);

-- 资产素材表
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

CREATE INDEX IF NOT EXISTS idx_asset_category ON assets(category);
CREATE INDEX IF NOT EXISTS idx_asset_tags ON assets(favorite);

-- 人设画像历史表
CREATE TABLE IF NOT EXISTS profile_history (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    content TEXT NOT NULL,
    style_keywords TEXT,
    profile TEXT NOT NULL,
    created_at TEXT NOT NULL
);

-- AI 内容生成记录表
CREATE TABLE IF NOT EXISTS generation_records (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    platforms TEXT NOT NULL,
    results TEXT NOT NULL,
    profile_snapshot TEXT,
    created_at TEXT NOT NULL
);

-- 发布任务表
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

CREATE INDEX IF NOT EXISTS idx_publish_status ON publish_tasks(status);

-- 发布记录表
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

CREATE INDEX IF NOT EXISTS idx_record_task ON publish_records(task_id);
