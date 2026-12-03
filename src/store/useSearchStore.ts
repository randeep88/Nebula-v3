import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import AsyncStorage from "@react-native-async-storage/async-storage";

const MAX_ITEMS = 10;

type SearchState = {
  history: string[];
  addToHistory: (query: string) => void;
  removeFromHistory: (query: string) => void;
  clearHistory: () => void;
};

export const useSearchStore = create<SearchState>()(
  persist(
    (set) => ({
      history: [],

      addToHistory: (query) =>
        set((state) => {
          const q = query.trim();
          if (!q) return state;
          const next = [
            q,
            ...state.history.filter((i) => i.toLowerCase() !== q.toLowerCase()),
          ].slice(0, MAX_ITEMS);
          return { history: next };
        }),

      removeFromHistory: (query) =>
        set((state) => ({
          history: state.history.filter((i) => i !== query),
        })),

      clearHistory: () => set({ history: [] }),
    }),
    {
      name: "searchHistory",
      storage: createJSONStorage(() => AsyncStorage),
    },
  ),
);