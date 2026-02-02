'use client';

import { Button } from '@/components/ui';

interface GenerateButtonProps {
  disabled: boolean;
  isLoading: boolean;
  loadingText?: string;
  credits: number;
  onClick: () => void;
}

export function GenerateButton({ disabled, isLoading, loadingText, credits, onClick }: GenerateButtonProps) {
  const getButtonText = () => {
    if (isLoading) return loadingText || '生成中...';
    if (credits <= 0) return '积分不足';
    return '生成图纸';
  };

  return (
    <div className="space-y-2">
      <Button
        onClick={onClick}
        disabled={disabled || isLoading}
        isLoading={isLoading}
        className="w-full"
        size="lg"
      >
        {getButtonText()}
      </Button>
      {!isLoading && credits > 0 && (
        <p className="text-xs text-center text-gray-500">生成将消耗 1 积分</p>
      )}
      {credits <= 0 && (
        <p className="text-xs text-center text-red-500">
          积分已用完，请联系客服充值
        </p>
      )}
    </div>
  );
}
