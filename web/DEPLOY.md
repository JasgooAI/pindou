# 饭饭拼豆 - Vercel 部署指南

## 快速部署

### 1. 准备工作

确保你有:
- GitHub 账号
- Vercel 账号（可用 GitHub 登录）
- 域名 pindou.lol（可选）

### 2. 推送代码到 GitHub

```bash
# 在项目根目录执行
git remote add origin https://github.com/你的用户名/pindou.git
git push -u origin main
```

### 3. 在 Vercel 部署

1. 访问 [vercel.com](https://vercel.com) 并登录
2. 点击 "Add New Project"
3. 导入你的 GitHub 仓库
4. 配置项目:
   - **Framework Preset**: Next.js
   - **Root Directory**: `web`
   - **Build Command**: `npm run build`
   - **Output Directory**: `.next`

### 4. 配置环境变量

在 Vercel 项目设置 → Environment Variables 中添加:

| 变量名 | 说明 | 示例值 |
|-------|------|--------|
| `PRESET_CODES` | 预设激活码 | `PINDOU-ABCD-1234:5,PINDOU-EFGH-5678:10` |
| `GEMINI_API_KEY` | Gemini API 密钥（可选） | `sk-xxx` |
| `GEMINI_BASE_URL` | API 基础 URL（可选） | `https://yunwu.ai/v1` |

### 5. 部署

点击 "Deploy" 按钮，等待部署完成。

### 6. 配置域名（可选）

1. 在 Vercel 项目设置 → Domains
2. 添加 `pindou.lol`
3. 按提示配置 DNS:
   - A 记录: `76.76.19.19`
   - 或 CNAME: `cname.vercel-dns.com`

## 环境变量详解

### PRESET_CODES（必需）

预设激活码列表，格式: `激活码:积分,激活码:积分`

```
PRESET_CODES=PINDOU-ABCD-1234:5,PINDOU-EFGH-5678:10,PINDOU-IJKL-9012:5
```

**注意**: Vercel 是 serverless 环境，数据不持久化。每次函数冷启动会重新加载环境变量中的激活码。用户使用后的积分变化在冷启动后会重置。

**生产环境建议**: 升级到持久化存储方案:
- [Turso](https://turso.tech/) - SQLite 边缘数据库（免费额度充足）
- [Vercel KV](https://vercel.com/docs/storage/vercel-kv) - Redis 风格存储
- [Vercel Postgres](https://vercel.com/docs/storage/vercel-postgres) - PostgreSQL

### GEMINI_API_KEY（可选）

用于 AI 风格化处理。不配置则跳过 AI 处理，直接使用原图像素化。

可通过 [yunwu.ai](https://yunwu.ai) 获取中转密钥。

## 本地开发

```bash
cd web
npm install
npm run dev
```

访问 http://localhost:3000

### 生成激活码（本地）

```bash
npm run generate-codes 10 5  # 生成 10 个激活码，每个 5 积分
```

## 测试激活码

开发环境始终可用的测试码:
- `PINDOU-TEST-0001` (5积分)
- `PINDOU-TEST-0002` (10积分, VIP)
- `PINDOU-DEMO-1234` (3积分)

## 故障排除

### 部署失败

1. 检查 Root Directory 是否设置为 `web`
2. 检查 Node.js 版本（需要 18+）
3. 查看 Vercel 构建日志

### 激活码无效

1. 检查 `PRESET_CODES` 环境变量格式
2. 确保激活码格式正确: `PINDOU-XXXX-XXXX`
3. 检查是否有多余空格

### 图片生成失败

1. 检查浏览器控制台错误
2. 确保图片格式为 JPG/PNG
3. 确保图片大小 < 5MB

## 监控和告警

### Vercel 内置监控

- 访问 Vercel Dashboard → Analytics
- 查看请求量、错误率、响应时间

### 飞书 Webhook（可选）

可在 API 中添加飞书 Webhook 通知:

```typescript
// 发送告警到飞书
async function sendFeishuAlert(message: string) {
  await fetch(process.env.FEISHU_WEBHOOK_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ msg_type: 'text', content: { text: message } }),
  });
}
```
