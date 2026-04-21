import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { avatarUrl } from '../utils/format';

interface AppShellProps {
  title: string;
  showBack?: boolean;
  rightSlot?: React.ReactNode;
  bgClass?: string;
  children: React.ReactNode;
}

/**
 * 共用的手機 App 外殼：綠色 header + 限制最大寬的卡片容器
 */
export default function AppShell({
  title,
  showBack,
  rightSlot,
  bgClass = 'bg-gray-50',
  children,
}: AppShellProps) {
  const navigate = useNavigate();
  const location = useLocation();
  const isHome = location.pathname === '/';

  return (
    <div className={`min-h-screen ${bgClass}`}>
      <div className="w-full bg-white min-h-screen relative flex flex-col">
        <header className="bg-brand-400 text-white px-4 py-3 flex justify-between items-center sticky top-0 z-40 shadow-sm">
          {showBack && !isHome ? (
            <button
              onClick={() => navigate(-1)}
              className="flex items-center gap-1 hover:bg-brand-500/30 px-2 py-1 rounded transition"
              aria-label="返回"
            >
              <ArrowLeft size={20} />
              <span className="text-sm">返回</span>
            </button>
          ) : (
            <Link to="/settings" className="w-8 h-8 flex items-center justify-center" aria-label="設定">
              <span className="block w-5 h-0.5 bg-white relative before:content-[''] before:absolute before:left-0 before:-top-1.5 before:w-5 before:h-0.5 before:bg-white after:content-[''] after:absolute after:left-0 after:top-1.5 after:w-5 after:h-0.5 after:bg-white" />
            </Link>
          )}
          <h1 className="font-medium text-base truncate max-w-[60%]">{title}</h1>
          {rightSlot ?? (
            <Link to="/me" className="w-8 h-8 rounded-full bg-brand-600 overflow-hidden border-2 border-white">
              <img src={avatarUrl('me')} alt="user" className="w-full h-full" />
            </Link>
          )}
        </header>
        {children}
      </div>
    </div>
  );
}
