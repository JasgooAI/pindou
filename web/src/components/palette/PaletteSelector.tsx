'use client';

import { PALETTE_BRANDS } from '@/lib/constants';

interface PaletteSelectorProps {
  brand: string;
  variant: string;
  onBrandChange: (brand: string) => void;
  onVariantChange: (variant: string) => void;
}

export function PaletteSelector({
  brand,
  variant,
  onBrandChange,
  onVariantChange,
}: PaletteSelectorProps) {
  // 获取当前品牌的可用规格
  const currentBrand = PALETTE_BRANDS.find((b) => b.value === brand);
  const variants = currentBrand?.variants || ['全色'];

  // 当品牌改变时，如果当前规格不可用，重置为第一个规格
  const handleBrandChange = (newBrand: string) => {
    onBrandChange(newBrand);
    const newBrandConfig = PALETTE_BRANDS.find((b) => b.value === newBrand);
    const newVariants = newBrandConfig?.variants || ['全色'];
    if (!newVariants.includes(variant)) {
      onVariantChange(newVariants[0]);
    }
  };

  return (
    <div className="space-y-3">
      {/* 品牌选择 */}
      <div>
        <label className="block text-xs text-gray-500 mb-1.5">品牌</label>
        <select
          value={brand}
          onChange={(e) => handleBrandChange(e.target.value)}
          className="w-full px-3 py-2 bg-white border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-pink-500 focus:border-transparent"
        >
          {PALETTE_BRANDS.map((b) => (
            <option key={b.value} value={b.value}>
              {b.label}
            </option>
          ))}
        </select>
      </div>

      {/* 规格选择 */}
      <div>
        <label className="block text-xs text-gray-500 mb-1.5">色数</label>
        <select
          value={variant}
          onChange={(e) => onVariantChange(e.target.value)}
          className="w-full px-3 py-2 bg-white border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-pink-500 focus:border-transparent"
        >
          {variants.map((v) => (
            <option key={v} value={v}>
              {v === '全色' ? '全色' : `${v}色`}
              {v === '48' && ' (推荐)'}
            </option>
          ))}
        </select>
      </div>

      {/* 品牌说明 */}
      <p className="text-xs text-gray-400">
        {brand === 'DMC' ? '适用于十字绣' : '适用于拼豆'}
      </p>
    </div>
  );
}
