import { RecentItem } from "@/src/store/useRecentStore";

export const getSongId = (song: any): string => String(song?.id ?? "");

export const getSongTitle = (song: any): string => song?.name ?? "";

export const getSongArtists = (song: any): string => {
  const primary = song?.artists?.primary;
  if (Array.isArray(primary) && primary.length > 0) {
    return primary.map((a: any) => a?.name).filter(Boolean).join(", ");
  }
  return "Unknown artist";
};

export const getSongImage = (song: any): string | undefined =>
  song?.image?.[2]?.url ?? song?.image?.[1]?.url ?? song?.image?.[0]?.url;

export const getSongStreamUrl = (song: any): string | undefined => {
  const list: any[] = song?.downloadUrl ?? [];
  return (
    list.find((d) => d?.quality === "320kbps")?.url ?? list[list.length - 1]?.url
  );
};

export const toTrack = (song: any) => ({
  id: getSongId(song),
  url: getSongStreamUrl(song),
  title: getSongTitle(song),
  artist: getSongArtists(song),
  artwork: getSongImage(song),
});

export const toSongRecent = (song: any): RecentItem => ({
  id: getSongId(song),
  type: "song",
  title: getSongTitle(song),
  subtitle: getSongArtists(song),
  image: getSongImage(song),
  data: song,
});