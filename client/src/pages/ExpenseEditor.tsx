import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Trash2 } from 'lucide-react';
import AppShell from '../components/AppShell';
import { useStore } from '../store/StoreContext';
import { Category, SplitMethod } from '../types';
import { categoryMeta, formatNT, avatarUrl } from '../utils/format';
import { calcShares } from '../utils/settlement';

export default function ExpenseEditor() {
  const { id } = useParams();
  const isNew = id === 'new';
  const navigate = useNavigate();
  const { group, addExpense, updateExpense, removeExpense } = useStore();

  const editing = !isNew ? group.expenses.find((e) => e.id === id) : undefined;

  const [title, setTitle] = useState(editing?.title ?? '');
  const [amount, setAmount] = useState<string>(editing?.amount ? String(editing.amount) : '');
  const [category, setCategory] = useState<Category>(editing?.category ?? 'food');
  const [payerId, setPayerId] = useState<string>(editing?.payerId ?? group.members[0]?.id ?? '');
  const [date, setDate] = useState<string>(editing?.date ?? new Date().toISOString().slice(0, 10));
  const [note, setNote] = useState<string>(editing?.note ?? '');
  const [participantIds, setParticipantIds] = useState<string[]>(
    editing?.shares.map((s) => s.memberId) ?? group.members.map((m) => m.id)
  );
  const [splitMethod, setSplitMethod] = useState<SplitMethod>(editing?.splitMethod ?? 'equal');
  const [manualValues, setManualValues] = useState<Record<string, number>>(() => {
    if (editing) {
      const m: Record<string, number> = {};
      editing.shares.forEach((s) => (m[s.memberId] = s.amount));
      return m;
    }
    return {};
  });

  const numericAmount = useMemo(() => {
    const v = parseFloat(amount);
    return isFinite(v) ? v : 0;
  }, [amount]);

  const computed = useMemo(
    () => calcShares(numericAmount, splitMethod, participantIds, manualValues),
    [numericAmount, splitMethod, participantIds, manualValues]
  );

  const computedTotal = computed.reduce((s, c) => s + c.amount, 0);
  const isAmountSplitInvalid =
    splitMethod === 'amount' && Math.abs(computedTotal - numericAmount) > 0.01;

  const handleSave = () => {
    if (!title.trim()) return alert('請輸入支出名稱');
    if (!numericAmount || numericAmount <= 0) return alert('請輸入有效金額');
    if (!payerId) return alert('請選擇付款人');
    if (participantIds.length === 0) return alert('請至少選擇一位分帳人');
    if (isAmountSplitInvalid) return alert('指定金額加總必須等於支出總金額');

    const payload = {
      title: title.trim(),
      amount: numericAmount,
      category,
      payerId,
      shares: computed,
      splitMethod,
      date,
      note: note.trim() || undefined,
    };
    if (isNew) addExpense(payload);
    else if (editing) updateExpense(editing.id, payload);
    navigate(-1);
  };

  const handleDelete = () => {
    if (!editing) return;
    if (confirm('確定刪除這筆支出？')) {
      removeExpense(editing.id);
      navigate(-1);
    }
  };

  // 切換分帳方式時重置 manualValues
  useEffect(() => {
    if (splitMethod === 'shares' && Object.keys(manualValues).length === 0) {
      const m: Record<string, number> = {};
      participantIds.forEach((id) => (m[id] = 1));
      setManualValues(m);
    }
  }, [splitMethod]); // eslint-disable-line

  return (
    <AppShell title={isNew ? '新增支出' : '編輯支出'} showBack
      rightSlot={
        !isNew ? (
          <button onClick={handleDelete} className="text-white" aria-label="刪除">
            <Trash2 size={20} />
          </button>
        ) : undefined
      }
    >
      <main className="flex-1 overflow-y-auto pb-32 no-scrollbar bg-gray-50">
        <div className="max-w-2xl mx-auto">
        {/* 金額大字輸入 */}
        <div className="bg-white px-4 py-6 border-b">
          <label className="text-xs text-gray-500">支出金額</label>
          <div className="flex items-baseline gap-2 mt-1">
            <span className="text-gray-400 text-2xl">NT$</span>
            <input
              type="number"
              inputMode="decimal"
              placeholder="0"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="flex-1 text-3xl font-semibold focus:outline-none placeholder-gray-300"
            />
          </div>
        </div>

        {/* 名稱 */}
        <div className="bg-white px-4 py-3 border-b mt-2">
          <label className="text-xs text-gray-500">支出名稱</label>
          <input
            type="text"
            placeholder="例如：晚餐 / 計程車"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full text-base focus:outline-none mt-1"
          />
        </div>

        {/* 分類 */}
        <div className="bg-white px-4 py-3 border-b">
          <label className="text-xs text-gray-500">分類</label>
          <div className="flex gap-2 mt-2 overflow-x-auto no-scrollbar">
            {(Object.keys(categoryMeta) as Category[]).map((key) => {
              const m = categoryMeta[key];
              const active = category === key;
              return (
                <button
                  key={key}
                  onClick={() => setCategory(key)}
                  className={`flex flex-col items-center justify-center gap-1 px-3 py-2 rounded-xl shrink-0 border ${
                    active ? 'border-brand-400 bg-brand-50' : 'border-gray-200 bg-white'
                  }`}
                >
                  <span className="text-xl">{m.emoji}</span>
                  <span className={`text-xs ${active ? 'text-brand-700' : 'text-gray-600'}`}>
                    {m.label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* 日期 / 付款人 */}
        <div className="bg-white px-4 py-3 border-b">
          <div className="flex gap-3">
            <div className="flex-1">
              <label className="text-xs text-gray-500">日期</label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full mt-1 text-sm focus:outline-none"
              />
            </div>
            <div className="flex-1">
              <label className="text-xs text-gray-500">付款人</label>
              <select
                value={payerId}
                onChange={(e) => setPayerId(e.target.value)}
                className="w-full mt-1 text-sm focus:outline-none bg-transparent"
              >
                {group.members.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* 分帳方式 */}
        <div className="bg-white px-4 py-3 border-b mt-2">
          <label className="text-xs text-gray-500">分帳方式</label>
          <div className="flex gap-2 mt-2">
            {(['equal', 'amount', 'shares'] as SplitMethod[]).map((m) => {
              const active = splitMethod === m;
              const label = { equal: '均分', amount: '指定金額', shares: '依份數' }[m];
              return (
                <button
                  key={m}
                  onClick={() => setSplitMethod(m)}
                  className={`flex-1 py-2 rounded-lg text-sm border ${
                    active
                      ? 'border-brand-400 bg-brand-50 text-brand-700'
                      : 'border-gray-200 text-gray-600'
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>
        </div>

        {/* 分帳人列表 */}
        <div className="bg-white px-4 py-3 border-b">
          <label className="text-xs text-gray-500">分帳人</label>
          <div className="mt-2 divide-y divide-gray-100">
            {group.members.map((m) => {
              const checked = participantIds.includes(m.id);
              const share = computed.find((c) => c.memberId === m.id)?.amount ?? 0;
              return (
                <div key={m.id} className="flex items-center gap-3 py-2">
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={(e) => {
                      if (e.target.checked) {
                        setParticipantIds((p) => [...p, m.id]);
                      } else {
                        setParticipantIds((p) => p.filter((x) => x !== m.id));
                      }
                    }}
                    className="w-4 h-4 accent-brand-500"
                  />
                  <img
                    src={avatarUrl(m.avatarSeed)}
                    className="w-8 h-8 rounded-full"
                    alt=""
                  />
                  <span className="flex-1 text-sm text-gray-700">{m.name}</span>
                  {checked && splitMethod === 'equal' && (
                    <span className="text-sm text-brand-600">{formatNT(share)}</span>
                  )}
                  {checked && splitMethod === 'amount' && (
                    <input
                      type="number"
                      inputMode="decimal"
                      placeholder="0"
                      value={manualValues[m.id] ?? ''}
                      onChange={(e) =>
                        setManualValues((v) => ({
                          ...v,
                          [m.id]: parseFloat(e.target.value) || 0,
                        }))
                      }
                      className="w-24 text-right border-b border-gray-200 text-sm focus:outline-none focus:border-brand-400"
                    />
                  )}
                  {checked && splitMethod === 'shares' && (
                    <div className="flex items-center gap-2">
                      <input
                        type="number"
                        min={0}
                        step={0.5}
                        value={manualValues[m.id] ?? 1}
                        onChange={(e) =>
                          setManualValues((v) => ({
                            ...v,
                            [m.id]: parseFloat(e.target.value) || 0,
                          }))
                        }
                        className="w-16 text-right border-b border-gray-200 text-sm focus:outline-none focus:border-brand-400"
                      />
                      <span className="text-xs text-gray-500 w-16 text-right">
                        {formatNT(share)}
                      </span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
          {isAmountSplitInvalid && (
            <p className="text-xs text-rose-500 mt-2">
              指定金額目前加總 {formatNT(computedTotal)}，與總額 {formatNT(numericAmount)} 不一致。
            </p>
          )}
        </div>

        {/* 備註 */}
        <div className="bg-white px-4 py-3 border-b mt-2">
          <label className="text-xs text-gray-500">備註</label>
          <textarea
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="(選填)"
            rows={2}
            className="w-full mt-1 text-sm focus:outline-none resize-none"
          />
        </div>
        </div>
      </main>

      {/* 底部固定按鈕 */}
      <div className="fixed bottom-0 left-0 right-0 p-3 bg-white border-t z-30">
        <div className="max-w-2xl mx-auto">
          <button
            onClick={handleSave}
            className="w-full bg-brand-500 text-white py-3 rounded-xl font-medium hover:bg-brand-600 active:scale-[.99] transition"
          >
            {isNew ? '儲存' : '更新'}
          </button>
        </div>
      </div>
    </AppShell>
  );
}
