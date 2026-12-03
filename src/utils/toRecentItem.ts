import { RecentItem } from "@/src/store/useRecentStore";
import { getSongArtists, getSongImage } from "./songUtils";

export type MediaType = "album" | "artist" | "playlist";
type TabBase = "search" | "home";

const PARAM_KEY: Record<MediaType, string> = {
  artist: "artistId",
  album: "albumId",
  playlist: "playlistId",
};

export const toRecentItem = (item: any, type: MediaType): RecentItem => ({
  id: String(item?.id),
  type,
  title: item?.name ?? "",
  subtitle: type === "album" ? getSongArtists(item) : undefined,
  image: getSongImage(item),
});

// Detail screen ka route. base se decide hota hai ki screen Search tab mein khule ya Home tab mein.
export const getMediaRoute = (type: MediaType, id: string, base: TabBase) => {
  const key = PARAM_KEY[type];
  return {
    pathname: `/(tabs)/(${base})/${type}/[${key}]`,
    params: { [key]: id },
  };
};