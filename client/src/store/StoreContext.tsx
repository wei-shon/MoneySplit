import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { Expense, Group, Member } from '../types';
import { uid } from '../utils/id';

const STORAGE_KEY = 'moneysplit:v1';

interface StoreState {
  group: Group;
}

interface StoreContextValue {
  group: Group;
  updateGroupName: (name: string) => void;
  updateAnnouncement: (text: string) => void;
  addMember: (name: string) => Member;
  removeMember: (id: string) => void;
  renameMember: (id: string, name: string) => void;
  addExpense: (expense: Omit<Expense, 'id'>) => void;
  updateExpense: (id: string, expense: Omit<Expense, 'id'>) => void;
  removeExpense: (id: string) => void;
  resetAll: () => void;
}

const StoreContext = createContext<StoreContextValue | null>(null);

function defaultState(): StoreState {
  const m1: Member = { id: uid(), name: '我', avatarSeed: 'me' };
  const m2: Member = { id: uid(), name: '小明', avatarSeed: 'ming' };
  const m3: Member = { id: uid(), name: '小華', avatarSeed: 'hua' };
  const m4: Member = { id: uid(), name: '小美', avatarSeed: 'mei' };

  const today = new Date().toISOString().slice(0, 10);
  const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10);

  return {
    group: {
      id: uid(),
      name: '週末出遊',
      bannerColor: 'emerald',
      announcement: '點擊「編輯群組」，可以在公告欄留下訊息給其他成員！',
      members: [m1, m2, m3, m4],
      expenses: [
        {
          id: uid(),
          title: '高鐵車票',
          amount: 4400,
          category: 'transport',
          payerId: m1.id,
          splitMethod: 'equal',
          shares: [m1, m2, m3, m4].map((m) => ({ memberId: m.id, amount: 1100 })),
          date: yesterday,
          note: '台北 → 高雄',
        },
        {
          id: uid(),
          title: '晚餐 - 海港餐廳',
          amount: 3200,
          category: 'food',
          payerId: m2.id,
          splitMethod: 'equal',
          shares: [m1, m2, m3, m4].map((m) => ({ memberId: m.id, amount: 800 })),
          date: today,
          note: '4 人合菜',
        },
        {
          id: uid(),
          title: '民宿訂房',
          amount: 6000,
          category: 'lodging',
          payerId: m3.id,
          splitMethod: 'equal',
          shares: [m1, m2, m3, m4].map((m) => ({ memberId: m.id, amount: 1500 })),
          date: today,
          note: '兩晚',
        },
      ],
    },
  };
}

function loadState(): StoreState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch (e) {
    console.warn('failed to load state', e);
  }
  return defaultState();
}

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<StoreState>(() => loadState());

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      /* ignore */
    }
  }, [state]);

  const value = useMemo<StoreContextValue>(() => {
    const update = (mut: (g: Group) => Group) => {
      setState((s) => ({ ...s, group: mut(s.group) }));
    };

    return {
      group: state.group,
      updateGroupName: (name) => update((g) => ({ ...g, name })),
      updateAnnouncement: (announcement) => update((g) => ({ ...g, announcement })),
      addMember: (name) => {
        const member: Member = {
          id: uid(),
          name: name.trim() || '新成員',
          avatarSeed: Math.random().toString(36).slice(2, 8),
        };
        update((g) => ({ ...g, members: [...g.members, member] }));
        return member;
      },
      removeMember: (id) => {
        update((g) => ({
          ...g,
          members: g.members.filter((m) => m.id !== id),
          expenses: g.expenses.filter(
            (e) => e.payerId !== id && !e.shares.some((s) => s.memberId === id)
          ),
        }));
      },
      renameMember: (id, name) => {
        update((g) => ({
          ...g,
          members: g.members.map((m) => (m.id === id ? { ...m, name } : m)),
        }));
      },
      addExpense: (expense) => {
        update((g) => ({ ...g, expenses: [{ ...expense, id: uid() }, ...g.expenses] }));
      },
      updateExpense: (id, expense) => {
        update((g) => ({
          ...g,
          expenses: g.expenses.map((e) => (e.id === id ? { ...expense, id } : e)),
        }));
      },
      removeExpense: (id) => {
        update((g) => ({ ...g, expenses: g.expenses.filter((e) => e.id !== id) }));
      },
      resetAll: () => setState(defaultState()),
    };
  }, [state]);

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}
