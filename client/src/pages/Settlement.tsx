import React, { useMemo } from 'react';
import AppShell from '../components/AppShell';
import { useStore } from '../store/StoreContext';
import { computeBalances, settle } from '../utils/settlement';
import { avatarUrl, formatNT } from '../utils/format';
import { ArrowRight } from 'lucide-react';

export default function Settlement() {
  const { group } = useStore();

  const balances = useMemo(
    () => computeBalances(group.members, group.expenses),
    [group]
  );
  const transfers = useMemo(() => settle(balances), [balances]);

  const memberById = (id: string) => group.members.find((m) => m.id === id);

  const totalExpense = group.expenses.reduce((s, e) => s + e.amount, 0);

  return (
    <AppShell title="結算 / 債務" showBack>
      <main className="flex-1 overflow-y-auto pb-12 bg-gray-50">
        <div className="max-w-3xl mx-auto">
        {/* 概覽卡 */}
        <div className="m-4 p-4 bg-white rounded-2xl shadow-sm">
          <p className="text-xs text-gray-500">{group.name} 總支出</p>
          <p className="text-2xl font-bold text-brand-600 mt-1">{formatNT(totalExpense)}</p>
          <p className="text-xs text-gray-500 mt-1">
            共 {group.expenses.length} 筆紀錄 · {group.members.length} 位成員
          </p>
        </div>

        {/* 個人結算 */}
        <section className="bg-white">
          <h3 className="px-4 pt-4 pb-2 text-sm font-medium text-gray-700">每人狀況</h3>
          <div className="divide-y divide-gray-100">
            {group.members.map((m) => {
              const b = balances[m.id] ?? 0;
              return (
                <div key={m.id} className="flex items-center gap-3 px-4 py-3">
                  <img src={avatarUrl(m.avatarSeed)} className="w-10 h-10 rounded-full" alt="" />
                  <span className="flex-1 text-gray-700">{m.name}</span>
                  <span
                    className={`font-medium ${
                      b > 0 ? 'text-brand-600' : b < 0 ? 'text-rose-500' : 'text-gray-400'
                    }`}
                  >
                    {b > 0 ? '＋' : ''}
                    {formatNT(b)}
                  </span>
                </div>
              );
            })}
          </div>
        </section>

        {/* 建議轉帳 */}
        <section className="mt-2 bg-white">
          <h3 className="px-4 pt-4 pb-2 text-sm font-medium text-gray-700">
            建議轉帳（最少 {transfers.length} 筆即可結清）
          </h3>
          {transfers.length === 0 ? (
            <div className="px-4 py-10 text-center text-gray-400 text-sm">
              已經結清囉 🎉
            </div>
          ) : (
            <div className="divide-y divide-gray-100">
              {transfers.map((t, i) => {
                const from = memberById(t.fromId);
                const to = memberById(t.toId);
                return (
                  <div key={i} className="flex items-center gap-3 px-4 py-3">
                    <img
                      src={avatarUrl(from?.avatarSeed ?? '')}
                      className="w-9 h-9 rounded-full"
                      alt=""
                    />
                    <span className="text-sm font-medium text-gray-700">{from?.name}</span>
                    <ArrowRight size={18} className="text-brand-500 mx-1" />
                    <img
                      src={avatarUrl(to?.avatarSeed ?? '')}
                      className="w-9 h-9 rounded-full"
                      alt=""
                    />
                    <span className="text-sm font-medium text-gray-700 flex-1">{to?.name}</span>
                    <span className="text-brand-600 font-semibold whitespace-nowrap">
                      {formatNT(t.amount)}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </section>
        </div>
      </main>
    </AppShell>
  );
}
