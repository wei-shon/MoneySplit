import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Users,
  FileText,
  Search,
  PieChart,
  Wallet,
  Settings,
  Plus,
  Sparkles,
  MessageCircle,
} from 'lucide-react';
import AppShell from '../components/AppShell';
import ExpenseCard from '../components/ExpenseCard';
import { useStore } from '../store/StoreContext';
import { formatNT } from '../utils/format';
import { computeBalances } from '../utils/settlement';

export default function Home() {
  const { group } = useStore();
  const navigate = useNavigate();
  const [showAnnouncement, setShowAnnouncement] = useState(true);

  const balances = computeBalances(group.members, group.expenses);
  const myId = group.members[0]?.id;
  const myBalance = balances[myId] ?? 0;

  const menu = [
    {
      icon: <Users size={20} />,
      label: `${group.members.length} 位成員`,
      to: '/members',
    },
    { icon: <FileText size={20} />, label: '結算', to: '/settlement' },
    { icon: <Search size={20} />, label: '搜尋', to: '/search' },
    { icon: <PieChart size={20} />, label: '統計', to: '/stats' },
    { icon: <Wallet size={20} />, label: '債務', to: '/settlement' },
    { icon: <Settings size={20} />, label: '設定', to: '/settings' },
  ];

  return (
    <AppShell title={group.name}>
      <main className="flex-1 overflow-y-auto pb-32 no-scrollbar">
        {/* Banner */}
        <div className="relative w-full h-44 overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-brand-300 via-brand-400 to-emerald-600" />
          <img
            src="https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=800&q=70"
            className="w-full h-full object-cover opacity-70 mix-blend-overlay"
            alt=""
          />
          {showAnnouncement && group.announcement && (
            <div className="absolute top-3 left-3 right-3 bg-white/95 backdrop-blur p-3 rounded-xl text-xs text-gray-700 shadow flex gap-2 items-start">
              <MessageCircle size={16} className="text-brand-500 mt-0.5 shrink-0" />
              <p className="flex-1 leading-relaxed">{group.announcement}</p>
              <button
                onClick={() => setShowAnnouncement(false)}
                className="text-gray-400 hover:text-gray-600 text-base leading-none"
                aria-label="關閉公告"
              >
                ×
              </button>
            </div>
          )}

          {/* 我的小結算卡 */}
          <div className="absolute bottom-3 left-3 right-3 bg-white rounded-xl shadow px-4 py-3">
            <p className="text-xs text-gray-500">我目前的狀況</p>
            <p
              className={`text-lg font-semibold ${
                myBalance >= 0 ? 'text-brand-600' : 'text-rose-500'
              }`}
            >
              {myBalance >= 0 ? '別人共欠我 ' : '我共欠別人 '}
              {formatNT(Math.abs(myBalance))}
            </p>
          </div>
        </div>

        {/* 功能 grid */}
        <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 px-4 py-4 bg-white max-w-5xl mx-auto w-full">
          {menu.map((m) => (
            <Link
              key={m.label}
              to={m.to}
              className="flex flex-col items-center gap-1.5 py-3 rounded-lg hover:bg-brand-50 transition group"
            >
              <div className="p-3 bg-brand-50 group-hover:bg-brand-100 rounded-full text-brand-600">
                {m.icon}
              </div>
              <span className="text-xs text-gray-600">{m.label}</span>
            </Link>
          ))}
        </div>

        <div className="h-2 bg-gray-100" />

        {/* 支出列表 */}
        <section className="max-w-5xl mx-auto w-full">
          <div className="px-4 pt-4 pb-2 flex items-center justify-between">
            <h2 className="text-sm font-medium text-gray-700">支出紀錄</h2>
            <span className="text-xs text-gray-400">共 {group.expenses.length} 筆</span>
          </div>

          {group.expenses.length === 0 ? (
            <div className="py-16 text-center opacity-70">
              <div className="w-20 h-20 bg-brand-100 rounded-full flex items-center justify-center mx-auto mb-3 text-brand-500 text-3xl">
                💰
              </div>
              <p className="text-gray-400 text-sm">還沒有任何紀錄，按下方 + 開始記帳！</p>
            </div>
          ) : (
            <div>
              {group.expenses.map((e) => (
                <ExpenseCard
                  key={e.id}
                  expense={e}
                  onClick={() => navigate(`/expense/${e.id}`)}
                />
              ))}
            </div>
          )}
        </section>
      </main>

      {/* 底部懸浮按鈕 */}
      <div className="fixed bottom-6 left-0 right-0 flex justify-center items-center gap-4 pointer-events-none px-4 z-30">
        <button
          onClick={() => navigate('/stats')}
          className="pointer-events-auto w-12 h-12 bg-indigo-500 rounded-full flex items-center justify-center text-white shadow-lg hover:scale-105 transition"
          aria-label="AI 智慧分析"
        >
          <Sparkles size={20} />
        </button>

        <button
          onClick={() => navigate('/expense/new')}
          className="pointer-events-auto w-16 h-16 bg-brand-400 rounded-full flex items-center justify-center text-white shadow-2xl hover:bg-brand-500 hover:scale-105 transition-all border-4 border-white"
          aria-label="新增支出"
        >
          <Plus size={32} />
        </button>

        <button
          onClick={() => navigate('/settlement')}
          className="pointer-events-auto w-12 h-12 bg-amber-500 rounded-full flex items-center justify-center text-white shadow-lg hover:scale-105 transition"
          aria-label="結算"
        >
          <Wallet size={20} />
        </button>
      </div>
    </AppShell>
  );
}
