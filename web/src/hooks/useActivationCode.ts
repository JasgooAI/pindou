'use client';

import { useState, useEffect, useCallback } from 'react';
import type { User } from '@/types';
import { isValidActivationCode, getCodeFromUrl } from '@/lib/utils';

interface UseActivationCodeReturn {
  code: string | null;
  user: User | null;
  isLoading: boolean;
  error: string | null;
  verify: (code: string) => Promise<boolean>;
  logout: () => void;
}

const STORAGE_KEY = 'pindou_activation_code';

export function useActivationCode(): UseActivationCodeReturn {
  const [code, setCode] = useState<string | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // 验证激活码
  const verify = useCallback(async (inputCode: string): Promise<boolean> => {
    if (!isValidActivationCode(inputCode)) {
      setError('激活码格式不正确');
      return false;
    }

    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch('/api/auth/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: inputCode }),
      });

      const data = await response.json();

      if (data.success && data.user) {
        setCode(inputCode);
        setUser(data.user);
        localStorage.setItem(STORAGE_KEY, inputCode);
        return true;
      } else {
        setError(data.message || '激活码无效');
        return false;
      }
    } catch {
      setError('验证失败，请稍后重试');
      return false;
    } finally {
      setIsLoading(false);
    }
  }, []);

  // 登出
  const logout = useCallback(() => {
    setCode(null);
    setUser(null);
    localStorage.removeItem(STORAGE_KEY);
  }, []);

  // 初始化：从 URL 或 localStorage 获取激活码
  useEffect(() => {
    const initCode = getCodeFromUrl() || localStorage.getItem(STORAGE_KEY);

    if (initCode) {
      verify(initCode);
    } else {
      setIsLoading(false);
    }
  }, [verify]);

  return { code, user, isLoading, error, verify, logout };
}
