'use client';

import { useState } from 'react';
import { Button, Input } from '@/components/ui';
import { isValidActivationCode } from '@/lib/utils';

interface ActivationEntryProps {
  onVerify: (code: string) => Promise<boolean>;
  isLoading: boolean;
  error: string | null;
}

export function ActivationEntry({ onVerify, isLoading, error }: ActivationEntryProps) {
  const [code, setCode] = useState('');
  const [localError, setLocalError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError(null);

    const trimmedCode = code.trim().toUpperCase();

    if (!trimmedCode) {
      setLocalError('请输入激活码');
      return;
    }

    if (!isValidActivationCode(trimmedCode)) {
      setLocalError('激活码格式不正确，正确格式：PINDOU-XXXX-XXXX');
      return;
    }

    await onVerify(trimmedCode);
  };

  const displayError = localError || error;

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 bg-gradient-to-b from-pink-50 to-white">
      {/* Logo 区域 */}
      <div className="text-center mb-8">
        <div className="text-6xl mb-4">🧩</div>
        <h1 className="text-3xl font-bold text-gray-900 mb-2">饭饭拼豆</h1>
        <p className="text-gray-500">上传照片，一键生成拼豆图纸</p>
      </div>

      {/* 激活码输入区域 */}
      <div className="w-full max-w-md">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Input
              type="text"
              placeholder="请输入激活码 PINDOU-XXXX-XXXX"
              value={code}
              onChange={(e) => {
                setCode(e.target.value.toUpperCase());
                setLocalError(null);
              }}
              error={displayError || undefined}
              className="text-center text-lg tracking-wider"
              disabled={isLoading}
              autoFocus
            />
          </div>

          <Button type="submit" className="w-full" size="lg" isLoading={isLoading} disabled={isLoading}>
            {isLoading ? '验证中...' : '开始使用'}
          </Button>
        </form>

        {/* 购买引导 */}
        <div className="mt-6 text-center">
          <p className="text-sm text-gray-500">
            还没有激活码？
            <a
              href="https://www.xiaohongshu.com"
              target="_blank"
              rel="noopener noreferrer"
              className="text-pink-500 hover:text-pink-600 ml-1"
            >
              去小红书购买 →
            </a>
          </p>
        </div>
      </div>

      {/* 底部说明 */}
      <div className="mt-12 text-center text-sm text-gray-400">
        <p>5.9 元 = 5 次生成机会</p>
        <p className="mt-1">支持宠物、情侣、偶像等多种场景</p>
      </div>
    </div>
  );
}
