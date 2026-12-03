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

  recommendationSeedId: string | null;
  recommendationUpdatedAt: number | null;

  addRecent: (item: RecentItem) => void;
  removeRecent: (type: RecentType, id: string) => void;
  clearRecents: () => void;

  refreshRecommendationSeed: () => void;
};

const MAX_RECENTS = 20;
const ROTATION_INTERVAL = 24 * 60 * 60 * 1000;

const getRandomSongId = (recents: RecentItem[], excludeId?: string | null) => {
  const songIds = [
    ...new Set(
      recents.filter((item) => item.type === "song").map((item) => item.id),
    ),
  ];

  if (!songIds.length) return null;

  // Prefer a different song when possible
  const candidates =
    songIds.length > 1 ? songIds.filter((id) => id !== excludeId) : songIds;

  return candidates[Math.floor(Math.random() * candidates.length)];
};

export const useRecentStore = create<RecentState>()(
  persist(
    (set) => ({
      recents: [],

      recommendationSeedId: null,
      recommendationUpdatedAt: null,

      addRecent: (item) =>
        set((state) => {
          const recents = [
            item,
            ...state.recents.filter(
              (r) => !(r.type === item.type && r.id === item.id),
            ),
          ].slice(0, MAX_RECENTS);

          // Initialize only when no seed exists
          if (!state.recommendationSeedId && item.type === "song") {
            return {
              recents,
              recommendationSeedId: getRandomSongId(recents),
              recommendationUpdatedAt: Date.now(),
            };
          }

          return { recents };
        }),

      removeRecent: (type, id) =>
        set((state) => ({
          recents: state.recents.filter(
            (r) => !(r.type === type && r.id === id),
          ),
        })),

      clearRecents: () =>
        set({
          recents: [],
        }),

      refreshRecommendationSeed: () =>
        set((state) => {
          const now = Date.now();

          const isExpired =
            !state.recommendationUpdatedAt ||
            now - state.recommendationUpdatedAt >= ROTATION_INTERVAL;

          if (!isExpired && state.recommendationSeedId) {
            return {};
          }

          const newSeedId = getRandomSongId(
            state.recents,
            state.recommendationSeedId,
          );

          return {
            recommendationSeedId: newSeedId,
            recommendationUpdatedAt: newSeedId ? now : null,
          };
        }),
    }),
    {
      name: "recents",
      storage: createJSONStorage(() => AsyncStorage),
    },
  ),
);
