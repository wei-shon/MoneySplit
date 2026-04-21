import React, { useMemo } from 'react';
import AppShell from '../components/AppShell';
import { useStore } from '../store/StoreContext';
import { categoryMeta, formatNT } from '../utils/format';
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Legend,
} from 'recharts';

export default function Stats() {
  const { group } = useStore();

  const byCategory = useMemo(() => {
    const m = new Map<string, number>();
    group.expenses.forEach((e) => m.set(e.category, (m.get(e.category) ?? 0) + e.amount));
    return Array.from(m.entries()).map(([key, amount]) => ({
      key,
      amount,
      label: categoryMeta[key as keyof typeof categoryMeta].label,
      color: categoryMeta[key as keyof typeof categoryMeta].color,
    }));
  }, [group]);

  const byMonth = useMemo(() => {
    const m = new Map<string, number>();
    group.expenses.forEach((e) => {
      const ym = e.date.slice(0, 7);
      m.set(ym, (m.get(ym) ?? 0) + e.amount);
    });
    return Array.from(m.entries())
      .sort()
      .map(([ym, amount]) => ({ month: ym, amount }));
  }, [group]);

  const total = group.expenses.reduce((s, e) => s + e.amount, 0);

  return (
    <AppShell title="支出統計" showBack>
      <main className="flex-1 overflow-y-auto pb-10 bg-gray-50">
        <div className="max-w-4xl mx-auto">
        <div className="m-4 p-4 bg-white rounded-2xl shadow-sm">
          <p className="text-xs text-gray-500">總支出</p>
          <p className="text-2xl font-bold text-brand-600 mt-1">{formatNT(total)}</p>
        </div>

        {/* 分類圓餅圖 */}
        <section className="mx-4 p-4 bg-white rounded-2xl shadow-sm mb-4">
          <h3 className="text-sm font-medium text-gray-700 mb-2">依分類</h3>
          {byCategory.length === 0 ? (
            <p className="text-center text-sm text-gray-400 py-8">尚無資料</p>
          ) : (
            <div className="h-60">
              <ResponsiveContainer>
                <PieChart>
                  <Pie
                    data={byCategory}
                    dataKey="amount"
                    nameKey="label"
                    innerRadius={50}
                    outerRadius={90}
                    paddingAngle={2}
                  >
                    {byCategory.map((c) => (
                      <Cell key={c.key} fill={c.color} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(v: number) => formatNT(v)} />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}
        </section>

        {/* 月度長條圖 */}
        <section className="mx-4 p-4 bg-white rounded-2xl shadow-sm mb-4">
          <h3 className="text-sm font-medium text-gray-700 mb-2">月度支出</h3>
          {byMonth.length === 0 ? (
            <p className="text-center text-sm text-gray-400 py-8">尚無資料</p>
          ) : (
            <div className="h-60">
              <ResponsiveContainer>
                <BarChart data={byMonth}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                  <XAxis dataKey="month" fontSize={12} />
                  <YAxis fontSize={12} />
                  <Tooltip formatter={(v: number) => formatNT(v)} />
                  <Bar dataKey="amount" fill="#10b981" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </section>

        {/* 分類列表 */}
        <section className="mx-4 p-4 bg-white rounded-2xl shadow-sm">
          <h3 className="text-sm font-medium text-gray-700 mb-2">分類明細</h3>
          <div className="divide-y divide-gray-100">
            {byCategory
              .sort((a, b) => b.amount - a.amount)
              .map((c) => (
                <div key={c.key} className="flex items-center gap-3 py-2">
                  <span
                    className="w-8 h-8 rounded-full flex items-center justify-center"
                    style={{ backgroundColor: c.color + '22' }}
                  >
                    {categoryMeta[c.key as keyof typeof categoryMeta].emoji}
                  </span>
                  <span className="flex-1 text-sm text-gray-700">{c.label}</span>
                  <span className="text-sm font-medium text-gray-800">{formatNT(c.amount)}</span>
                  <span className="text-xs text-gray-400 w-12 text-right">
                    {total > 0 ? `${Math.round((c.amount / total) * 100)}%` : ''}
                  </span>
                </div>
              ))}
          </div>
        </section>
        </div>
      </main>
    </AppShell>
  );
}
