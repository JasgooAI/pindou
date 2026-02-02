'use client';

import { cn } from '@/lib/utils';
import { SCENE_CONFIGS } from '@/lib/constants';
import type { Scene } from '@/types';

interface SceneSelectorProps {
  selected: Scene;
  onChange: (scene: Scene) => void;
}

const scenes: Scene[] = ['pet', 'couple', 'idol'];

export function SceneSelector({ selected, onChange }: SceneSelectorProps) {
  return (
    <div className="grid grid-cols-3 gap-2">
      {scenes.map((scene) => {
        const config = SCENE_CONFIGS[scene];
        const isSelected = selected === scene;

        return (
          <button
            key={scene}
            onClick={() => onChange(scene)}
            className={cn(
              'flex flex-col items-center justify-center p-3 rounded-lg border-2 transition-all',
              isSelected
                ? 'border-pink-500 bg-pink-50 text-pink-700'
                : 'border-gray-200 hover:border-gray-300 text-gray-600 hover:bg-gray-50'
            )}
          >
            <span className="text-2xl mb-1">{config.icon}</span>
            <span className="text-sm font-medium">{config.label}</span>
          </button>
        );
      })}
    </div>
  );
}
