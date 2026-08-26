# 运营中控台

医疗健康行业自媒体运营管理模块，用于在 Work OS 中管理“选题 - 标准化生产 - 医学/合规审核 - 发布 - 数据复盘 - 资产沉淀”的完整闭环。

## 技术栈

- Next.js
- TypeScript
- Tailwind CSS
- Recharts
- localStorage 本地保存数据

## 启动方式

```bash
npm install
npm run dev
```

浏览器打开终端显示的本地地址即可使用。

## Cloudflare 部署

项目使用 OpenNext 部署为 Cloudflare Worker，D1 绑定配置在 `wrangler.jsonc`。首次部署或 schema 变更时执行：

```bash
npm run db:migration
npm run cloudflare:deploy
```

本地验证 Cloudflare Worker 产物：

```bash
npm run cloudflare:preview
```

生产环境的 `OPENAI_API_KEY` 和 `DEEPSEEK_API_KEY` 请通过 Wrangler secret 或 Cloudflare 控制台配置，不要写入仓库。

## AI 接入配置

复制 `.env.example` 为 `.env.local`。原有内容详情和数据复盘 AI 使用 OpenAI 配置：

```bash
OPENAI_API_KEY=你的 OpenAI API Key
OPENAI_MODEL=gpt-5.6-luna
```

生产车间的个人 IP 内容生产 MVP 使用 DeepSeek OpenAI 兼容接口：

```bash
DEEPSEEK_API_KEY=你的 DeepSeek API Key
DEEPSEEK_MODEL=deepseek-chat
```

AI MVP 能力包括：

- 在内容详情抽屉生成标题建议。
- 在内容详情抽屉生成提纲和初稿草稿。
- 在数据复盘页生成月度复盘建议。

AI 生成结果只作为草稿，需要人工点击“应用”才会写入内容字段。AI 不会自动通过医学审核或合规审核，也不会自动发布内容。

生产车间 MVP 支持：

- 粘贴 3 篇文章样本，提取人设 Profile。
- 输入主标题，选择公众号、小红书、知乎并生成多平台内容。
- 使用 TipTap 富文本编辑草稿。
- 本地完成敏感词、字数、CTA 等基础质检。
- 复制内容、导出 Markdown、导出或导入平台模板 JSON。
- 历史生成记录保存到浏览器 `localStorage`。

## 已包含功能

- 工作台：核心指标、今日待办、7 日发布计划、内容表现图表。
- 选题库：搜索、筛选、新增选题、立项并生成内容主卡与生产工单。
- 生产车间：个人 IP 人设提取、多平台生成、富文本编辑、质检、导出和模板管理。
- 内容看板：按生命周期状态展示，支持拖拽变更状态。
- 发布日历：月历和列表视图，发布前校验医学审核与合规审核。
- 内容详情抽屉：基础信息、SOP 进度、审核意见、发布数据与复盘。
- 数据复盘：趋势图、平台对比、内容类型对比、可编辑月度建议。
- 内容资产库：资产分类、标签、收藏和复制为新内容。
- CSV 导出：导出当前内容运营数据。

## 数据说明

第一版使用浏览器 `localStorage` 保存数据，刷新后会保留新增和修改内容。模拟数据包含 12 条围绕肿瘤精准医学、NGS 检测、病理送检和医学会议传播的中文内容记录。

本地开发使用 Wrangler 提供的本地 D1，生产环境使用 `content-growth-console-db` 远端 D1；业务数据通过 `/api/db` 读写。
