import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: '饭饭拼豆 - 照片转拼豆图纸',
  description: '上传照片，一键生成可实际制作的拼豆图纸和物料清单',
  keywords: ['拼豆', '拼豆图纸', '像素画', '手工', 'DIY'],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN">
      <body className="antialiased">{children}</body>
    </html>
  );
}
