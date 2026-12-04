import { useQuery } from "@tanstack/react-query";
import {
  getFeaturedPlaylists,
  getNewReleases,
  getTrending,
} from "../services/homeFeed.service";
import { normalizeTrendingSong } from "../utils/normalizeTrendingSong";

export const useTrending = (language = "hindi") => {
  return useQuery({
    queryKey: ["home", "trending", language],

    queryFn: async () => {
      const songs = await getTrending(language);

      return songs.map(normalizeTrendingSong);
    },

    staleTime: 6 * 60 * 60 * 1000,
  });
};

export const useFeaturedPlaylists = () => {
  return useQuery({
    queryKey: ["home", "featured-playlists"],
    queryFn: getFeaturedPlaylists,
    staleTime: 6 * 60 * 60 * 1000,
  });
};

export const useNewReleases = () => {
  return useQuery({
    queryKey: ["home", "new-releases"],
    queryFn: getNewReleases,
    staleTime: 6 * 60 * 60 * 1000,
  });
};
