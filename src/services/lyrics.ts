import { lyricsApi } from "../utils/api";

export type Lyrics = {
  id: number;
  trackName: string;
  artistName: string;
  albumName: string;
  duration: number;
  instrumental: boolean;
  plainLyrics: string | null;
  syncedLyrics: string | null;
};

export const searchLyrics = async (query: string) => {
  const { data } = await lyricsApi.get("/search", {
    params: { q: query },
  });

  return data as Lyrics[];
};

export const getLyrics = async ({
  trackName,
  artistName,
  albumName,
  duration,
}: {
  trackName: string;
  artistName: string;
  albumName?: string;
  duration?: number;
}) => {
  const { data } = await lyricsApi.get("/get", {
    params: {
      track_name: trackName,
      artist_name: artistName,
      ...(albumName && { album_name: albumName }),
      ...(duration && { duration: Math.round(duration) }),
    },
  });

  return data as Lyrics;
};
