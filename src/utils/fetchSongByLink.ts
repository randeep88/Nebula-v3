import type { QueryClient } from "@tanstack/react-query";
import { getSongDetailsByLink } from "@/src/hooks/useSongData";

const SONG_STALE_TIME = 60 * 60 * 1000;
const SONG_GC_TIME = 24 * 60 * 60 * 1000;

export const fetchSongByLink = async (
  queryClient: QueryClient,
  link: string,
) => {
  if (!link) throw new Error("Song link is required");

  return queryClient.fetchQuery({
    queryKey: ["song-by-link", link],
    queryFn: async () => {
      const list = await getSongDetailsByLink(link);
      const song = Array.isArray(list) ? list[0] : list;
      if (!song) throw new Error("Song details not found");
      return song;
    },
    staleTime: SONG_STALE_TIME,
    gcTime: SONG_GC_TIME,
    retry: (count, error: any) => {
      const status = error?.response?.status;
      if (status && status >= 400 && status < 500) return false;
      return count < 1;
    },
  });
};

export const fetchSongsByLinks = async (
  queryClient: QueryClient,
  items: any[],
) => {
  const songs = await Promise.all(
    items
      .filter((item) => item.type === "song" && item.url)
      .map((item) => fetchSongByLink(queryClient, item.url)),
  );

  return songs;
};
