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
import { generatePattern } from '@/lib/generate';
import type { Scene, GridSize, GenerateResult } from '@/types';

export function Workspace() {
  const { user, code, updateCredits } = useUser();

  // 工作状态
  const [uploadedImage, setUploadedImage] = useState<string | null>(null);
  const [selectedScene, setSelectedScene] = useState<Scene>('pet');
  const [gridSize, setGridSize] = useState<GridSize>(29);
  const [paletteBrand, setPaletteBrand] = useState('MARD');
  const [paletteVariant, setPaletteVariant] = useState('48');

  // 生成状态
  const [isGenerating, setIsGenerating] = useState(false);
  const [generateStatus, setGenerateStatus] = useState<string>('');
  const [result, setResult] = useState<GenerateResult | null>(null);
  const [error, setError] = useState<string | null>(null);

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
    if (!uploadedImage || !user || user.credits <= 0 || !code) return;

    setIsGenerating(true);
    setError(null);

    try {
      const { result: genResult, remainingCredits } = await generatePattern(
        {
          image: uploadedImage,
          scene: selectedScene,
          gridSize,
          paletteBrand,
          paletteVariant,
          useAI: false, // MVP 暂不启用 AI
          isVip: user.isVip,
        },
        code,
        (step) => setGenerateStatus(step)
      );

      setResult(genResult);
      updateCredits(remainingCredits);
    } catch (err) {
      console.error('生成失败:', err);
      setError(err instanceof Error ? err.message : '生成失败，请重试');
    } finally {
      setIsGenerating(false);
      setGenerateStatus('');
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

            {/* 错误提示 */}
            {error && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-3">
                <p className="text-sm text-red-600">{error}</p>
              </div>
            )}

            {/* 生成按钮 */}
            <GenerateButton
              disabled={!uploadedImage || (user?.credits ?? 0) <= 0}
              isLoading={isGenerating}
              loadingText={generateStatus}
              credits={user?.credits ?? 0}
              onClick={handleGenerate}
            />
          </div>
        </div>
      </main>
    </div>
  );
}
