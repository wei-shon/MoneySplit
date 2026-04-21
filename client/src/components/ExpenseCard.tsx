import React from 'react';
import { Expense } from '../types';
import { categoryMeta, formatNT } from '../utils/format';
import { useStore } from '../store/StoreContext';

interface Props {
  expense: Expense;
  onClick?: (expense: Expense) => void;
}

export default function ExpenseCard({ expense, onClick }: Props) {
  const { group } = useStore();
  const payer = group.members.find((m) => m.id === expense.payerId);
  const meta = categoryMeta[expense.category];

  return (
    <button
      onClick={() => onClick?.(expense)}
      className="w-full text-left flex gap-3 px-4 py-3 hover:bg-gray-50 active:bg-gray-100 transition border-b border-gray-100"
    >
      <div
        className="w-11 h-11 rounded-full flex items-center justify-center text-xl shrink-0"
        style={{ backgroundColor: meta.color + '22' }}
      >
        <span>{meta.emoji}</span>
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-baseline justify-between gap-2">
          <p className="font-medium text-gray-800 truncate">{expense.title}</p>
          <span className="text-brand-600 font-semibold whitespace-nowrap">
            {formatNT(expense.amount)}
          </span>
        </div>
        <div className="flex justify-between items-center text-xs text-gray-500 mt-0.5">
          <span className="truncate">
            {payer?.name ?? '未知'} 付款 · {meta.label}
          </span>
          <span>{expense.date.slice(5)}</span>
        </div>
      </div>
    </button>
  );
}
