import { backendAPI } from "../utils/backendAPI";

export type FeedResponse<T> = {
  success?: boolean;
  items?: T[];
  data?: T[];
};

export const getTrending = async (language = "hindi") => {
  const { data } = await backendAPI.get(
    "/home/trending",
    { params: { language } }
  );

  return data.items ?? data.data ?? data;
};

export const getFeaturedPlaylists = async () => {
  const { data } = await backendAPI.get(
    "/home/featured-playlists"
  );

  return data.items ?? data.data ?? data;
};

export const getNewReleases = async () => {
  const { data } = await backendAPI.get(
    "/home/new-releases"
  );

  return data.items ?? data.data ?? data;
};