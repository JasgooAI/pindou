'use client';

import { UserProvider, useUser } from '@/lib/UserContext';
import { ActivationEntry } from '@/components/ActivationEntry';
import { Workspace } from '@/components/Workspace';

function AppContent() {
  const { user, isLoading, error, verify } = useUser();

  // 加载中状态
  if (isLoading && !user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="text-4xl mb-4 animate-bounce">🧩</div>
          <p className="text-gray-500">加载中...</p>
        </div>
      </div>
    );
  }

  // 未登录：显示激活码入口
  if (!user) {
    return <ActivationEntry onVerify={verify} isLoading={isLoading} error={error} />;
  }

  // 已登录：显示工作台
  return <Workspace />;
}

export default function Home() {
  return (
    <UserProvider>
      <AppContent />
    </UserProvider>
  );
}
