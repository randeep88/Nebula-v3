import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import AsyncStorage from "@react-native-async-storage/async-storage";

export type RecentType = "song" | "album" | "artist" | "playlist";

export type RecentItem = {
  id: string;
  type: RecentType;
  title: string;
  subtitle?: string;
  image?: string;
  data?: any;
};

type RecentState = {
  recents: RecentItem[];
  addRecent: (item: RecentItem) => void;
  removeRecent: (type: RecentType, id: string) => void;
  clearRecents: () => void;
};

const MAX_RECENTS = 20;

export const useRecentStore = create<RecentState>()(
  persist(
    (set) => ({
      recents: [],

      addRecent: (item) =>
        set((state) => ({
          recents: [
            item,
            ...state.recents.filter(
              (r) => !(r.type === item.type && r.id === item.id),
            ),
          ].slice(0, MAX_RECENTS),
        })),

      removeRecent: (type, id) =>
        set((state) => ({
          recents: state.recents.filter(
            (r) => !(r.type === type && r.id === id),
          ),
        })),

      clearRecents: () => set({ recents: [] }),
    }),
    {
      name: "recents",
      storage: createJSONStorage(() => AsyncStorage),
    },
  ),
);