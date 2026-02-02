'use client';

import { useState } from 'react';
import { useUser } from '@/lib/UserContext';
import { Header } from '@/components/workspace/Header';
import { ImageUploader } from '@/components/upload/ImageUploader';
import { SceneSelector } from '@/components/workspace/SceneSelector';
import { GridSizeSelector } from '@/components/workspace/GridSizeSelector';
import { PaletteSelector } from '@/components/palette/PaletteSelector';
import { GenerateButton } from '@/components/workspace/GenerateButton';
import { ResultView } from '@/components/result/ResultView';
import { SCENE_CONFIGS } from '@/lib/constants';
import type { Scene, GridSize, GenerateResult } from '@/types';

export function Workspace() {
  const { user, code } = useUser();

  // 工作状态
  const [uploadedImage, setUploadedImage] = useState<string | null>(null);
  const [selectedScene, setSelectedScene] = useState<Scene>('pet');
  const [gridSize, setGridSize] = useState<GridSize>(29);
  const [paletteBrand, setPaletteBrand] = useState('MARD');
  const [paletteVariant, setPaletteVariant] = useState('48');

  // 生成状态
  const [isGenerating, setIsGenerating] = useState(false);
  const [result, setResult] = useState<GenerateResult | null>(null);

  // 处理场景选择（自动填充推荐参数）
  const handleSceneChange = (scene: Scene) => {
    setSelectedScene(scene);
    const config = SCENE_CONFIGS[scene];
    setGridSize(config.defaultGridSize);
    setPaletteBrand(config.defaultPalette.brand);
    setPaletteVariant(config.defaultPalette.variant);
  };

  // 处理生成
  const handleGenerate = async () => {
    if (!uploadedImage || !user || user.credits <= 0) return;

    setIsGenerating(true);

    try {
      // TODO: Phase 5 时实现真实 API 调用
      // 模拟生成过程
      await new Promise((resolve) => setTimeout(resolve, 2000));

      // 模拟结果
      setResult({
        pixelImage: uploadedImage, // 暂时使用原图
        bom: [
          { id: 'M01', name: '正白', hex: '#FFFFFF', count: 120 },
          { id: 'M02', name: '正黑', hex: '#000000', count: 85 },
          { id: 'M15', name: '粉红', hex: '#FFB6C1', count: 156 },
          { id: 'M23', name: '天蓝', hex: '#87CEEB', count: 98 },
          { id: 'M45', name: '橙黄', hex: '#FFA500', count: 67 },
        ],
        totalCount: gridSize * gridSize,
      });
    } catch (error) {
      console.error('生成失败:', error);
    } finally {
      setIsGenerating(false);
    }
  };

  // 返回工作台
  const handleBack = () => {
    setResult(null);
  };

  // 如果有结果，显示结果页
  if (result) {
    return (
      <ResultView
        result={result}
        paletteBrand={paletteBrand}
        paletteVariant={paletteVariant}
        gridSize={gridSize}
        onBack={handleBack}
      />
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* 顶部状态栏 */}
      <Header code={code} credits={user?.credits ?? 0} />

      {/* 主内容区 */}
      <main className="max-w-7xl mx-auto px-4 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* 左侧：上传区 + 预览区 */}
          <div className="lg:col-span-2 space-y-6">
            <ImageUploader
              image={uploadedImage}
              onImageChange={setUploadedImage}
            />
          </div>

          {/* 右侧：参数配置区 */}
          <div className="space-y-6">
            {/* 场景模板 */}
            <div className="bg-white rounded-xl p-4 shadow-sm">
              <h3 className="text-sm font-medium text-gray-700 mb-3">场景模板</h3>
              <SceneSelector selected={selectedScene} onChange={handleSceneChange} />
            </div>

            {/* 网格尺寸 */}
            <div className="bg-white rounded-xl p-4 shadow-sm">
              <h3 className="text-sm font-medium text-gray-700 mb-3">网格尺寸</h3>
              <GridSizeSelector selected={gridSize} onChange={setGridSize} />
            </div>

            {/* 色板选择 */}
            <div className="bg-white rounded-xl p-4 shadow-sm">
              <h3 className="text-sm font-medium text-gray-700 mb-3">色板选择</h3>
              <PaletteSelector
                brand={paletteBrand}
                variant={paletteVariant}
                onBrandChange={setPaletteBrand}
                onVariantChange={setPaletteVariant}
              />
            </div>

            {/* 生成按钮 */}
            <GenerateButton
              disabled={!uploadedImage || (user?.credits ?? 0) <= 0}
              isLoading={isGenerating}
              credits={user?.credits ?? 0}
              onClick={handleGenerate}
            />
          </div>
        </div>
      </main>
    </div>
  );
}
