import { useQuery } from "@tanstack/react-query";
import { suggestedSongApi } from "../utils/api";

const useSuggestedSongs = (songId: string | null) => {
  const {
    data: suggestedSongs,
    isPending,
    refetch: refetchSuggestedSongs,
  } = useQuery({
    queryKey: ["suggested-songs", songId],
    queryFn: async () => {
      if (!songId) return;
      const res = await suggestedSongApi.get(`/songs/${songId}/suggestions`);

      return res.data.data;
    },
    enabled: !!songId,
  });

  return { suggestedSongs, isPending, refetchSuggestedSongs };
};

export default useSuggestedSongs;
