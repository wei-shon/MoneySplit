import { Expense, Member, Settlement } from '../types';

/**
 * 計算每位成員的淨額（正：被欠錢，負：應付錢）。
 */
export function computeBalances(
  members: Member[],
  expenses: Expense[]
): Record<string, number> {
  const balances: Record<string, number> = {};
  members.forEach((m) => (balances[m.id] = 0));

  expenses.forEach((expense) => {
    // 付款人借出全額
    if (balances[expense.payerId] !== undefined) {
      balances[expense.payerId] += expense.amount;
    }
    // 各成員依分攤金額借入
    expense.shares.forEach((s) => {
      if (balances[s.memberId] !== undefined) {
        balances[s.memberId] -= s.amount;
      }
    });
  });

  // 修正浮點誤差，四捨五入到 2 位小數
  Object.keys(balances).forEach((k) => {
    balances[k] = Math.round(balances[k] * 100) / 100;
  });
  return balances;
}

/**
 * 將 balances 轉成最少筆數的轉帳建議。
 * 演算法：每次取最大欠款者付給最大被欠者，直到全部歸零。
 */
export function settle(balances: Record<string, number>): Settlement[] {
  const debtors: { id: string; amount: number }[] = [];
  const creditors: { id: string; amount: number }[] = [];

  Object.entries(balances).forEach(([id, amount]) => {
    if (amount < -0.009) debtors.push({ id, amount: -amount });
    else if (amount > 0.009) creditors.push({ id, amount });
  });

  const result: Settlement[] = [];
  // sort descending
  debtors.sort((a, b) => b.amount - a.amount);
  creditors.sort((a, b) => b.amount - a.amount);

  let i = 0;
  let j = 0;
  while (i < debtors.length && j < creditors.length) {
    const pay = Math.min(debtors[i].amount, creditors[j].amount);
    const amount = Math.round(pay * 100) / 100;
    if (amount > 0) {
      result.push({
        fromId: debtors[i].id,
        toId: creditors[j].id,
        amount,
      });
    }
    debtors[i].amount -= pay;
    creditors[j].amount -= pay;
    if (debtors[i].amount < 0.009) i++;
    if (creditors[j].amount < 0.009) j++;
  }
  return result;
}

/**
 * 依分帳方式計算每位成員應分攤金額。
 */
export function calcShares(
  total: number,
  method: 'equal' | 'amount' | 'shares',
  participantIds: string[],
  manual: Record<string, number> = {}
): { memberId: string; amount: number }[] {
  if (participantIds.length === 0) return [];

  if (method === 'equal') {
    const each = Math.round((total / participantIds.length) * 100) / 100;
    // 補上分配時的餘數，丟給第一個人
    const remainder = Math.round((total - each * participantIds.length) * 100) / 100;
    return participantIds.map((id, idx) => ({
      memberId: id,
      amount: idx === 0 ? Math.round((each + remainder) * 100) / 100 : each,
    }));
  }

  if (method === 'amount') {
    return participantIds.map((id) => ({
      memberId: id,
      amount: Math.round((manual[id] ?? 0) * 100) / 100,
    }));
  }

  // shares 模式：依份數比例計算
  const totalShares = participantIds.reduce(
    (sum, id) => sum + (manual[id] ?? 1),
    0
  );
  return participantIds.map((id) => ({
    memberId: id,
    amount:
      totalShares > 0
        ? Math.round(((manual[id] ?? 1) / totalShares) * total * 100) / 100
        : 0,
  }));
}
