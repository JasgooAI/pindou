'use client';

import { cn } from '@/lib/utils';
import { GRID_SIZES } from '@/lib/constants';
import type { GridSize } from '@/types';

interface GridSizeSelectorProps {
  selected: GridSize;
  onChange: (size: GridSize) => void;
}

export function GridSizeSelector({ selected, onChange }: GridSizeSelectorProps) {
  return (
    <div className="space-y-2">
      {GRID_SIZES.map((size) => {
        const isSelected = selected === size.value;

        return (
          <button
            key={size.value}
            onClick={() => onChange(size.value)}
            className={cn(
              'w-full flex items-center justify-between p-3 rounded-lg border-2 transition-all text-left',
              isSelected
                ? 'border-pink-500 bg-pink-50'
                : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
            )}
          >
            <div>
              <div className={cn('font-medium', isSelected ? 'text-pink-700' : 'text-gray-900')}>
                {size.label}
              </div>
              <div className="text-xs text-gray-500 mt-0.5">{size.description}</div>
            </div>
            {/* 尺寸示意图 */}
            <div
              className={cn(
                'flex-shrink-0 border-2 rounded',
                isSelected ? 'border-pink-400 bg-pink-100' : 'border-gray-300 bg-gray-100'
              )}
              style={{
                width: size.value === 29 ? 24 : size.value === 39 ? 32 : 40,
                height: size.value === 29 ? 24 : size.value === 39 ? 32 : 40,
              }}
            />
          </button>
        );
      })}
    </div>
  );
}
