import React, { useState } from 'react';
import AppShell from '../components/AppShell';
import { useStore } from '../store/StoreContext';
import { RotateCcw, Info } from 'lucide-react';

export default function Settings() {
  const { group, updateGroupName, updateAnnouncement, resetAll } = useStore();
  const [name, setName] = useState(group.name);
  const [announcement, setAnnouncement] = useState(group.announcement ?? '');

  return (
    <AppShell title="群組設定" showBack>
      <main className="flex-1 overflow-y-auto bg-gray-50">
        <div className="max-w-3xl mx-auto">
        <section className="mt-3 bg-white p-4">
          <label className="text-xs text-gray-500">群組名稱</label>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            onBlur={() => name.trim() && updateGroupName(name.trim())}
            className="w-full mt-1 border-b border-gray-200 focus:outline-none focus:border-brand-400 text-base py-2"
          />
        </section>

        <section className="mt-3 bg-white p-4">
          <label className="text-xs text-gray-500">群組公告</label>
          <textarea
            value={announcement}
            onChange={(e) => setAnnouncement(e.target.value)}
            onBlur={() => updateAnnouncement(announcement.trim())}
            rows={3}
            className="w-full mt-1 border border-gray-200 rounded-lg p-2 text-sm focus:outline-none focus:border-brand-400"
            placeholder="例如：這是畢業旅行的記帳群組～"
          />
        </section>

        <section className="mt-3 bg-white p-4">
          <button
            onClick={() => {
              if (confirm('確定重置所有資料？這會刪除所有成員與支出紀錄。')) {
                resetAll();
              }
            }}
            className="w-full flex items-center justify-center gap-2 text-rose-500 border border-rose-200 rounded-lg py-3 hover:bg-rose-50 transition"
          >
            <RotateCcw size={18} /> 重置所有資料
          </button>
        </section>

        <section className="mt-3 bg-white p-4 text-xs text-gray-500 flex gap-2">
          <Info size={14} className="shrink-0 mt-0.5" />
          <p>
            MoneySplit 是一款類 lightsplit 的記帳分帳工具，資料儲存於你的瀏覽器（localStorage），離線也可使用。
          </p>
        </section>
        </div>
      </main>
    </AppShell>
  );
}
