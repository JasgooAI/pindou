'use client';

import { useState } from 'react';
import { Button } from '@/components/ui';
import type { GenerateResult, GridSize } from '@/types';

interface ResultViewProps {
  result: GenerateResult;
  paletteBrand: string;
  paletteVariant: string;
  gridSize: GridSize;
  onBack: () => void;
}

export function ResultView({
  result,
  paletteBrand,
  paletteVariant,
  gridSize,
  onBack,
}: ResultViewProps) {
  const [copied, setCopied] = useState(false);

  // 复制 BOM 清单
  const handleCopyBOM = () => {
    const bomText = `饭饭拼豆 - 物料清单
色板：${paletteBrand} ${paletteVariant === '全色' ? '全色' : paletteVariant + '色'}
尺寸：${gridSize}×${gridSize}

${result.bom.map((item) => `${item.id} ${item.name} ${item.count}颗`).join('\n')}

总计：${result.totalCount}颗`;

    navigator.clipboard.writeText(bomText).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  // 下载图纸（带水印）
  const handleDownload = () => {
    // TODO: Phase 5 时实现水印添加
    const link = document.createElement('a');
    link.href = result.pixelImage;
    link.download = `pindou_${gridSize}x${gridSize}_${Date.now()}.png`;
    link.click();
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* 顶部导航 */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 h-14 flex items-center justify-between">
          <button
            onClick={onBack}
            className="flex items-center text-gray-600 hover:text-gray-900 transition-colors"
          >
            <svg className="w-5 h-5 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            返回
          </button>
          <Button onClick={handleDownload} size="sm">
            下载图纸
          </Button>
        </div>
      </header>

      {/* 主内容 */}
      <main className="max-w-7xl mx-auto px-4 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* 图纸预览 */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-xl shadow-sm p-4">
              <h2 className="text-lg font-medium text-gray-900 mb-4">图纸预览</h2>
              <div className="aspect-square max-h-[500px] bg-gray-100 rounded-lg flex items-center justify-center overflow-hidden">
                <img
                  src={result.pixelImage}
                  alt="生成的图纸"
                  className="max-w-full max-h-full object-contain"
                  style={{ imageRendering: 'pixelated' }}
                />
              </div>
              <p className="text-xs text-gray-400 mt-2 text-center">
                下载的图纸将包含 pindou.lol 水印
              </p>
            </div>
          </div>

          {/* BOM 表 */}
          <div className="space-y-4">
            <div className="bg-white rounded-xl shadow-sm p-4">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-medium text-gray-900">物料清单</h2>
                <button
                  onClick={handleCopyBOM}
                  className="text-sm text-pink-500 hover:text-pink-600 transition-colors"
                >
                  {copied ? '已复制!' : '复制清单'}
                </button>
              </div>

              {/* 表格 */}
              <div className="overflow-hidden rounded-lg border border-gray-200">
                <table className="w-full text-sm">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-3 py-2 text-left text-gray-600">色号</th>
                      <th className="px-3 py-2 text-left text-gray-600">颜色</th>
                      <th className="px-3 py-2 text-left text-gray-600">名称</th>
                      <th className="px-3 py-2 text-right text-gray-600">数量</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {result.bom.map((item) => (
                      <tr key={item.id} className="hover:bg-gray-50">
                        <td className="px-3 py-2 font-mono text-gray-900">{item.id}</td>
                        <td className="px-3 py-2">
                          <div
                            className="w-5 h-5 rounded border border-gray-300"
                            style={{ backgroundColor: item.hex }}
                          />
                        </td>
                        <td className="px-3 py-2 text-gray-700">{item.name}</td>
                        <td className="px-3 py-2 text-right text-gray-900">{item.count}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* 总计 */}
              <div className="mt-4 pt-4 border-t border-gray-200 flex justify-between items-center">
                <span className="text-gray-600">总计</span>
                <span className="text-lg font-bold text-pink-500">{result.totalCount} 颗</span>
              </div>
            </div>

            {/* VIP 引导 */}
            <div className="bg-gradient-to-r from-pink-500 to-purple-500 rounded-xl p-4 text-white">
              <div className="flex items-center gap-2 mb-2">
                <span className="text-lg">✨</span>
                <span className="font-medium">升级 VIP</span>
              </div>
              <p className="text-sm text-white/80 mb-3">导出无水印高清图纸，享受更多特权</p>
              <button className="w-full py-2 bg-white text-pink-500 rounded-lg text-sm font-medium hover:bg-white/90 transition-colors">
                了解 VIP
              </button>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
