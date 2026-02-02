# Findings & Decisions: 饭饭拼豆

## Requirements

### 核心需求（V1 MVP）
- 用户上传照片（JPG/PNG，≤5MB）
- AI 风格化生成（Gemini via yunwu.ai，0.1元/张）
- 像素图纸转换（匹配真实拼豆色板，CIEDE2000 算法）
- 网格尺寸：小板 29×29、中板 39×39、大板 49×49
- BOM 表生成（色号 + 名称 + 数量）
- 激活码系统（激活码=账号，极简方案）
- 场景模板（宠物、情侣、偶像）= AI prompt + 推荐参数
- 图纸导出（PNG，带水印）
- 响应式设计（移动端优先 + 桌面端适配）

### 色板需求（命脉级）
- MARD：全色/24/48/72/96/120/144/221色
- COCO：全色
- 漫漫：全色
- 盼盼：全色
- 咪小窝：全色
- DMC（十字绣）：全色

### 商业需求
- 定价：5.9 元/5 次生成
- 激活码自动发货（小红书电商）
- 好评返积分（订单号匹配 + RPA + 飞书兜底）
- 积分永久有效
- 作品存储：普通用户 1 个月，VIP 永久（后期）

---

## Research Findings

### 竞品分析（2026-02-02）

#### 1. 椰子拼豆 (coconut404.cn)
- **定位**：AI 拼豆图生成器
- **上传限制**：JPG/JPEG/PNG，最大 5MB
- **生成风格**：6种（宠物、人像、Q版大头、Q版、卡通转拼豆）
- **商业模式**：积分制
- **技术路线**：AI 生成（非传统像素转换）
- **可借鉴**：风格分类、灵感展示区

#### 2. MonsterAI (monsterai.art)
- **定位**：AI 像素画生成器 + 拼豆图纸制作
- **生成风格**：PixsAi、精致像素风、动漫像素风、Q版像素风、星露谷像素、Minecraft像素风
- **尺寸选项**：默认/小
- **商业模式**：积分制（3 积分/次）
- **激活码方案**：`?xx=PIXM-M01-VHPXMYJZ`
- **好评机制**：好评返积分
- **可借鉴**：激活码即账号、好评返积分机制

#### 3. 豆毛帮 (doumaobang.online)
- **定位**：传统拼豆图纸制作工具
- **颜色系统**：多种调色板（MARD各规格、COCO、漫漫、盼盼、咪小窝、DMC）
- **渲染模式**：像素风格/卡通/真实
- **网格设置**：可调横纵格子数
- **BOM 功能**：✅ 总颗粒数、色号名称、集中度统计
- **可借鉴**：色板选择、BOM 表格式

### 技术路线决策

**最终方案**：AI 生成 + 传统算法结合
- AI 负责风格化（生成像素艺术风图片）
- 传统算法负责色板匹配（精准对应实际拼豆颜色）

---

## Technical Decisions

| Decision | Rationale |
|----------|-----------|
| Next.js 14 + React 18 | Vercel 原生支持，SSR/SSG 灵活 |
| TypeScript | 类型安全，减少 bug |
| Tailwind CSS | 快速开发，响应式设计 |
| Canvas API | 浏览器原生，无需后端计算像素 |
| CIEDE2000 色差算法 | 比欧氏距离更符合人眼感知 |
| SQLite (better-sqlite3) | 轻量级，MVP 够用 |
| Vercel 免费版 | 免费、快速、自动 CI/CD |
| Gemini 3.0 Pro (yunwu.ai) | 用户已有服务商，0.1元/张 |
| 飞书 Webhook | 异常告警通知 |

### React 最佳实践（来自 Vercel）

1. **CRITICAL - 消除异步瀑布流**
   - 避免顺序执行可并行的异步操作
   - 数据库调用从串联改为并行

2. **CRITICAL - 减少客户端包大小**
   - 控制 JavaScript 传输量

3. **具体技巧**：
   - 循环优化：合并多次扫描为单次遍历
   - 状态初始化：使用 `useState(() => fn())` 避免重复计算

---

## Brainstorming 确认的细节

### 网格尺寸
| 规格 | 尺寸 | 适用场景 |
|-----|------|---------|
| 小板 | 29×29 格 | 钥匙扣、小挂件 |
| 中板 | 39×39 格 | 杯垫、摆件 |
| 大板 | 49×49 格 | 相框、装饰画 |

**UI 要求**：选择时展示尺寸示意图

### 导出格式
- PNG 图片（通用，方便手机查看）
- PDF 后期考虑作为 VIP 功能

### 水印设计
```
┌────────────────────────────────┐
│ [饭饭拼豆logo]                  │
│                                │
│      （图纸主体内容）            │
│                                │
├────────────────────────────────┤
│ 由 pindou.lol 生成             │
└────────────────────────────────┘
```
- VIP 去水印在功能层面引导，不在图片上显示营销文字

### 场景模板
| 场景 | AI 风格 | 默认网格 | 默认色板 |
|-----|--------|---------|---------|
| 宠物 | Q萌可爱、圆润、大眼睛 | 29×29 | MARD 48色 |
| 情侣 | 温馨甜蜜、简约 | 39×39 | MARD 72色 |
| 偶像 | 精致、高还原度 | 49×49 | MARD 120色 |

### AI 失败处理
| 失败类型 | 处理 | 扣积分 |
|---------|------|--------|
| 系统错误 | 自动重试 1 次 | 否 |
| 内容违规 | 提示更换图片 | 是 |
| 图片问题 | 上传前校验 | 否 |

### 好评返积分流程
```
用户下单 → 记录「订单号 ↔ 激活码」
    ↓
RPA 监控评论区 → 匹配订单号 → 自动加积分
    ↓
匹配失败 → 飞书 webhook → 人工处理
```

### 并发处理
- MVP 阶段不做特殊处理
- 预期日活 <100，Vercel 免费版够用
- 火了再升级：Vercel Pro → 独立服务器 + Redis 队列

---

## Issues Encountered

| Issue | Resolution |
|-------|------------|
| 竞品网站截图显示白色 | 网站使用 Canvas，改用 DOM snapshot |
| yunwu.ai 文档需 JS 加载 | 开发时再对接 API |

---

## Resources

### 竞品网站
- 椰子拼豆：https://coconut404.cn/
- MonsterAI：https://monsterai.art/zh
- 豆毛帮：https://www.doumaobang.online/page/pinDou.html

### 技术参考
- Vercel React 最佳实践：https://vercel.com/blog/introducing-react-best-practices
- Next.js 文档：https://nextjs.org/docs
- CIEDE2000 色差算法：https://en.wikipedia.org/wiki/Color_difference#CIEDE2000

### AI 服务
- yunwu.ai（Gemini 中转）：https://yunwu.ai

### 色板数据获取（已完成）

#### 数据来源
| 品牌 | 来源 | 颜色数量 |
|-----|------|---------|
| MARD/COCO/漫漫/盼盼/咪小窝 | 豆毛帮 Main.js | 291色/品牌 |
| DMC 十字绣 | cassandramdias.com | 454色 |

#### 数据格式
```typescript
interface PaletteColor {
  id: string;     // 色号，如 "A01"
  name: string;   // 颜色名称
  hex: string;    // HEX颜色，如 "#FAF5CD"
  rgb: { r: number; g: number; b: number; };
}

interface Palette {
  brand: string;
  variant: string;
  totalColors: number;
  colors: PaletteColor[];
}
```

#### 文件列表
- `data/palettes/index.json` - 色板索引
- `data/palettes/mard.json` - MARD 全色(291色)
- `data/palettes/mard-24.json` ~ `mard-144.json` - MARD 子集
- `data/palettes/coco.json` - COCO 全色
- `data/palettes/漫漫.json` - 漫漫全色
- `data/palettes/盼盼.json` - 盼盼全色
- `data/palettes/咪小窝.json` - 咪小窝全色
- `data/palettes/dmc.json` - DMC 十字绣全色(454色)
- `data/palettes/palette-map.json` - 跨品牌颜色映射

#### 关键发现
- 豆毛帮网站 Main.js 包含完整的五品牌色号映射表
- 每个 HEX 颜色对应所有五个品牌的色号
- MARD 与 COCO/漫漫/盼盼/咪小窝 可以互相转换
- DMC 是独立的十字绣色系，与拼豆品牌无直接映射

---

## Visual/Browser Findings

### 椰子拼豆 DOM 结构
- 导航：🥥 椰子拼豆
- 标题：AI拼豆图生成器
- 流程：选择图片 → 选择风格 → 生成
- 灵感展示区 + 常见问题

### MonsterAI DOM 结构
- 标题：AI 像素画生成器
- 流程：1.上传图片 2.选择风格
- 尺寸：默认/小
- 积分显示 + 生成按钮
- 灵感展示 + 常见问题

### 豆毛帮 DOM 结构
- 账号系统：账号/密码/积分/会员
- 需要登录后使用主功能

---

*Update this file after every 2 view/browser/search operations*
