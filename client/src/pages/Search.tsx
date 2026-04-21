import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search as SearchIcon } from 'lucide-react';
import AppShell from '../components/AppShell';
import { useStore } from '../store/StoreContext';
import ExpenseCard from '../components/ExpenseCard';

export default function Search() {
  const { group } = useStore();
  const [q, setQ] = useState('');
  const navigate = useNavigate();

  const filtered = useMemo(() => {
    const k = q.trim().toLowerCase();
    if (!k) return [];
    return group.expenses.filter(
      (e) =>
        e.title.toLowerCase().includes(k) ||
        e.note?.toLowerCase().includes(k) ||
        group.members.find((m) => m.id === e.payerId)?.name.toLowerCase().includes(k)
    );
  }, [q, group]);

  return (
    <AppShell title="搜尋支出" showBack>
      <main className="flex-1 overflow-y-auto bg-gray-50">
        <div className="max-w-3xl mx-auto">
        <div className="p-4 bg-white border-b sticky top-0 z-10">
          <div className="flex items-center gap-2 bg-gray-100 rounded-full px-4 py-2">
            <SearchIcon size={18} className="text-gray-400" />
            <input
              autoFocus
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="輸入名稱、備註、付款人..."
              className="flex-1 bg-transparent focus:outline-none text-sm"
            />
            {q && (
              <button onClick={() => setQ('')} className="text-gray-400 text-sm">
                清除
              </button>
            )}
          </div>
        </div>
        <div className="bg-white">
          {q.trim() === '' ? (
            <div className="text-center py-16 text-gray-400 text-sm">
              輸入關鍵字搜尋支出
            </div>
          ) : filtered.length === 0 ? (
            <div className="text-center py-16 text-gray-400 text-sm">
              找不到符合「{q}」的支出
            </div>
          ) : (
            filtered.map((e) => (
              <ExpenseCard key={e.id} expense={e} onClick={() => navigate(`/expense/${e.id}`)} />
            ))
          )}
        </div>
        </div>
      </main>
    </AppShell>
  );
}
