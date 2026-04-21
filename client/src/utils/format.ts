export function formatNT(amount: number): string {
  const sign = amount < 0 ? '-' : '';
  const abs = Math.abs(amount);
  return `${sign}NT$ ${abs.toLocaleString('zh-TW', { minimumFractionDigits: 0, maximumFractionDigits: 2 })}`;
}

export const categoryMeta = {
  food: { label: '餐飲', emoji: '🍱', color: '#f59e0b' },
  transport: { label: '交通', emoji: '🚗', color: '#3b82f6' },
  lodging: { label: '住宿', emoji: '🏨', color: '#8b5cf6' },
  entertainment: { label: '娛樂', emoji: '🎬', color: '#ec4899' },
  shopping: { label: '購物', emoji: '🛍️', color: '#14b8a6' },
  other: { label: '其他', emoji: '📦', color: '#64748b' },
} as const;

export type CategoryKey = keyof typeof categoryMeta;

export function avatarUrl(seed: string): string {
  return `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(seed)}`;
}
