'use client';

import { useUser } from '@/lib/UserContext';

interface HeaderProps {
  code: string | null;
  credits: number;
}

export function Header({ code, credits }: HeaderProps) {
  const { logout } = useUser();

  return (
    <header className="bg-white border-b border-gray-200 sticky top-0 z-10">
      <div className="max-w-7xl mx-auto px-4 h-14 flex items-center justify-between">
        {/* Logo */}
        <div className="flex items-center gap-2">
          <span className="text-2xl">🧩</span>
          <span className="font-bold text-lg text-gray-900">饭饭拼豆</span>
        </div>

        {/* 用户信息 */}
        <div className="flex items-center gap-4">
          <div className="text-sm text-gray-600">
            <span className="hidden sm:inline">激活码：</span>
            <span className="font-mono text-gray-900">{code}</span>
          </div>
          <div className="h-4 w-px bg-gray-300" />
          <div className="text-sm">
            <span className="text-gray-600">剩余积分：</span>
            <span className={`font-bold ${credits > 0 ? 'text-pink-500' : 'text-red-500'}`}>
              {credits}
            </span>
          </div>
          <button
            onClick={logout}
            className="text-sm text-gray-500 hover:text-gray-700 transition-colors"
          >
            退出
          </button>
        </div>
      </div>
    </header>
  );
}
