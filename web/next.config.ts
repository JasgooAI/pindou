import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  // 图片优化
  images: {
    unoptimized: true,
  },

  // Turbopack 配置（Next.js 16 默认使用 Turbopack）
  turbopack: {
    // 可以在这里添加 Turbopack 特定配置
  },

  // 服务端操作配置
  serverExternalPackages: ['better-sqlite3'],
};

export default nextConfig;
