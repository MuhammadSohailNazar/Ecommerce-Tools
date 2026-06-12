import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Currency, CalculationHistoryEntry } from '@/types/calculator';

interface CalculatorStore {
  currency: Currency;
  darkMode: boolean;
  history: CalculationHistoryEntry[];
  setCurrency: (c: Currency) => void;
  toggleDarkMode: () => void;
  addHistory: (entry: Omit<CalculationHistoryEntry, 'id' | 'timestamp'>) => void;
  clearHistory: () => void;
  removeHistory: (id: string) => void;
}

export const useCalculatorStore = create<CalculatorStore>()(
  persist(
    (set, get) => ({
      currency: 'USD',
      darkMode: true,
      history:  [],

      setCurrency: (currency) => set({ currency }),

      toggleDarkMode: () => {
        const next = !get().darkMode;
        set({ darkMode: next });
        document.documentElement.classList.toggle('dark', next);
      },

      addHistory: (entry) => {
        const newEntry: CalculationHistoryEntry = {
          ...entry,
          id:        crypto.randomUUID(),
          timestamp: Date.now(),
        };
        set(s => ({
          history: [newEntry, ...s.history].slice(0, 50), // keep last 50
        }));
      },

      clearHistory: () => set({ history: [] }),

      removeHistory: (id) =>
        set(s => ({ history: s.history.filter(e => e.id !== id) })),
    }),
    {
      name: 'ecommerce-calc-store',
      partialize: (s) => ({ currency: s.currency, darkMode: s.darkMode, history: s.history }),
    }
  )
);
