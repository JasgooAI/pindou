# Task Plan: 饭饭拼豆 MVP

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

## Goal
创建「饭饭拼豆」(pindou.lol) Web 端拼豆图纸生成工具，让拼豆新手小白上传照片，通过 AI 风格化 + 精准色板匹配，生成可实际制作的拼豆图纸和 BOM 表。

## Current Phase
Phase 8（准备开始）- 或部署上线

---

## 项目信息

| 项目 | 内容 |
|-----|------|
| 产品名称 | 饭饭拼豆 |
| 域名 | pindou.lol |
| 目标用户 | 拼豆新手小白 |
| 核心场景 | 照片转拼豆（宠物/情侣/偶像） |
| 售卖场域 | 小红书电商 → 全平台 |
| 定价 | 5.9 元/5 次 |
| 毛利 | 5.4 元/单（91%） |

---

## Phases

### Phase 1: 需求确认 & 竞品调研
- [x] 分析竞品（椰子拼豆、MonsterAI、豆毛帮）
- [x] 确定技术路线（AI + 传统算法结合）
- [x] 确定商业模式和变现方式
- [x] 确定账号系统（激活码即账号）
- [x] Brainstorming 完善需求细节
- [x] 创建设计文档和 PRD
- **Status:** complete

### Phase 2: 色板数据获取
- [x] 调研 MARD 品牌色板数据（全色/24/48/72/96/120/144 色）
- [x] 调研 COCO 品牌色板数据
- [x] 调研漫漫品牌色板数据
- [x] 调研盼盼品牌色板数据
- [x] 调研咪小窝品牌色板数据
- [x] 调研 DMC 十字绣色板数据
- [x] 整理为统一 JSON 格式
- **Status:** complete

### Phase 3: 项目初始化
- [x] 初始化 Next.js 项目（Next.js 16 + React 19）
- [x] 配置 TypeScript + Tailwind CSS 4
- [x] 搭建目录结构（components/lib/types/hooks/data）
- [x] 配置 ESLint + Prettier
- [x] 初始化 Git 仓库（首次提交完成）
- [x] 色板数据移入 public 目录
- **Status:** complete

### Phase 4: UI 组件开发
- [x] 激活码入口页（ActivationEntry）
- [x] 主工作台布局（Workspace，响应式）
- [x] 图片上传组件（ImageUploader，支持拖拽）
- [x] 场景模板选择器（SceneSelector）
- [x] 网格尺寸选择器（GridSizeSelector，带示意图）
- [x] 色板选择器（PaletteSelector，品牌+规格联动）
- [x] 生成按钮 + Loading 状态（GenerateButton）
- [x] 结果页（ResultView，图纸预览 + BOM 表）
- [x] 下载功能（暂无水印，Phase 5 实现）
- [x] 用户状态管理（UserContext）
- [x] 激活码验证 API（mock 数据）
- **Status:** complete

### Phase 5: 核心算法开发
- [x] CIEDE2000 色差匹配算法（Lab 色彩空间、色差计算）
- [x] 图片像素化算法（居中裁剪、缩放、色板匹配）
- [x] Gemini API 集成（yunwu.ai 中转，可选）
- [x] BOM 表统计生成（集成在像素化流程中）
- [x] 水印添加算法（logo + 底部文字）
- [x] 生成 API 端点（/api/generate）
- [x] 前端生成流程整合
- **Status:** complete

### Phase 6: 激活码系统
- [x] SQLite 数据库设置（better-sqlite3, WAL 模式）
- [x] 数据库表设计（users, generations）
- [x] 激活码生成器（npm run generate-codes）
- [x] 激活码验证 API（真实数据库查询）
- [x] 积分扣减逻辑（事务保证原子性）
- [x] 用户信息 API（/api/user）
- **Status:** complete

### Phase 7: 测试 & 部署
- [x] Vercel 部署配置（vercel.json, next.config.ts）
- [x] 统一存储层（支持 SQLite/内存自动切换）
- [x] 环境变量配置（PRESET_CODES, GEMINI_API_KEY）
- [x] 部署文档（DEPLOY.md）
- [ ] 部署到 Vercel（需用户操作）
- [ ] 域名 pindou.lol 配置（需用户操作）
- **Status:** 配置完成，待部署

### Phase 8: 上线运营
- [ ] 准备小红书笔记素材
- [ ] 上架电商商品
- [ ] 配置自动发货
- [ ] 准备客服话术
- **Status:** pending

---

## V1 功能清单

| 功能 | 优先级 | 状态 |
|-----|-------|------|
| 激活码验证 | P0 | ⬜ |
| 图片上传（JPG/PNG，≤5MB） | P0 | ⬜ |
| 场景模板（宠物/情侣/偶像） | P0 | ⬜ |
| 网格尺寸（29×29/39×39/49×49） | P0 | ⬜ |
| 色板选择（MARD/COCO/漫漫/盼盼/咪小窝/DMC） | P0 | ⬜ |
| AI 风格化（Gemini via yunwu.ai） | P0 | ⬜ |
| 像素化 + 色板匹配（CIEDE2000） | P0 | ⬜ |
| BOM 表生成 | P0 | ⬜ |
| 图纸导出（PNG，带水印） | P0 | ⬜ |
| 积分系统 | P0 | ⬜ |
| 响应式设计（移动端优先） | P0 | ⬜ |
| VIP 无水印 | P1 | ⬜ |
| 历史记录 | P1 | ⬜ |

---

## Key Decisions

| Decision | Rationale |
|----------|-----------|
| 产品名：饭饭拼豆 | 可爱、有个人品牌感 |
| 域名：pindou.lol | 便宜、好记、有趣 |
| 技术栈：Next.js + React + Tailwind | Vercel 部署友好，快速开发 |
| 账号系统：激活码即账号 | 零注册门槛，用户体验最简 |
| 色板匹配：CIEDE2000 算法 | 比欧氏距离更符合人眼感知 |
| 网格尺寸：29/39/49 三种 | 覆盖常见拼豆板规格 |
| 水印：角落 logo + 底部品牌名 | 不影响使用，又能传播品牌 |
| AI 失败：区分类型处理 | 系统错误不扣分，违规扣分 |
| 好评返积分：订单号匹配 + RPA | 出错率最低，飞书兜底 |
| 积分有效期：永久 | 用户友好 |
| 并发：MVP 不做特殊处理 | 初期日活 <100，Vercel 够用 |

---

## 文档索引

| 文档 | 路径 | 用途 |
|-----|------|------|
| 设计文档 | `docs/plans/2026-02-02-pindou-design.md` | 完整产品设计 |
| PRD | `docs/PRD.md` | 产品需求规格 |
| 调研发现 | `findings.md` | 竞品分析、技术发现 |
| 进度日志 | `progress.md` | 开发进度记录 |

---

## Errors Encountered

| Error | Attempt | Resolution |
|-------|---------|------------|
| - | - | - |

---

## Notes

- **色板数据是产品命脉**，必须精准获取
- 参考 MonsterAI 激活码方案：`?code=PINDOU-XXXX-XXXX`
- 好评返积分用订单号匹配，出错飞书告警
- 遵循 React 最佳实践：消除异步瀑布流、减少包大小
- 使用 superpowers:executing-plans 执行开发任务
