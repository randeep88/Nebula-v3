import { useQuery } from "@tanstack/react-query";
import { api } from "../utils/api";

export const getSongDetails = async (songId: string | number) => {
  const res = await api.get(`/songs/${songId}`);
  return res.data.data;
};

export const getSongDetailsByLink = async (link: string) => {
  const res = await api.get("/songs", {
    params: { link },
  });

  return res.data.data;
};

export const useSongData = (songId: string | number) => {
  return useQuery({
    queryKey: ["song-details", String(songId)],
    queryFn: () => getSongDetails(songId),
    enabled: !!songId,
    staleTime: 60 * 60 * 1000,
  });
};

export const useSongDataByLink = (songLink: string) => {
  return useQuery({
    queryKey: ["song-by-link-list", songLink],
    queryFn: () => getSongDetailsByLink(songLink),
    enabled: !!songLink,
    staleTime: 60 * 60 * 1000,
  });
};
