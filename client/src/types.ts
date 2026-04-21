export type SplitMethod = 'equal' | 'amount' | 'shares';

export type Category =
  | 'food'
  | 'transport'
  | 'lodging'
  | 'entertainment'
  | 'shopping'
  | 'other';

export interface Member {
  id: string;
  name: string;
  avatarSeed: string;
}

export interface ExpenseShare {
  memberId: string;
  /** 該成員應分攤的金額 */
  amount: number;
}

export interface Expense {
  id: string;
  title: string;
  amount: number;
  category: Category;
  /** 付款人 id 列表（簡化：先支援單人付款） */
  payerId: string;
  /** 各成員分攤金額 */
  shares: ExpenseShare[];
  splitMethod: SplitMethod;
  date: string; // ISO yyyy-mm-dd
  note?: string;
}

export interface Group {
  id: string;
  name: string;
  members: Member[];
  expenses: Expense[];
  bannerColor?: string;
  announcement?: string;
}

export interface Settlement {
  fromId: string;
  toId: string;
  amount: number;
}
