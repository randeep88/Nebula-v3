import AsyncStorage from "@react-native-async-storage/async-storage";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { backendAPI } from "../utils/backendAPI";
import { usePlayerStore } from "../store/usePlayerStore";

const useLastPlayedSong = () => {
  const [token, setToken] = useState<string | null>(null);
  const queryClient = useQueryClient();
  const registerSongs = usePlayerStore((s) => s.registerSongs);

  useEffect(() => {
    AsyncStorage.getItem("token").then(setToken);
  }, []);

  const {
    data: lastPlayedSong,
    isPending: loadingLastPlayed,
    refetch: refetchLastPlayedSong,
  } = useQuery({
    queryKey: ["lastPlayedSong"],
    queryFn: async () => {
      const headers = { Authorization: `Bearer ${token}` };

      const { data: last } = await backendAPI.get("/library/lastplayed", {
        headers,
      });
      if (!last?.songId) return null;

      const { data: song } = await backendAPI.get(`/songs/${last.songId}`, {
        headers,
      });
      registerSongs([song]);
      return song;
    },
    enabled: !!token,
  });

  const lastPlayedSongId = lastPlayedSong?.id
    ? String(lastPlayedSong.id)
    : undefined;

  const { mutate: updateLastPlayedSong, isPending: updatingLastPlayedSong } =
    useMutation({
      mutationFn: async (songId: string) => {
        if (!token) throw new Error("No token found");
        const res = await backendAPI.patch(
          "/library/lastplayed/update",
          { songId },
          { headers: { Authorization: `Bearer ${token}` } },
        );
        return res.data;
      },
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ["lastPlayedSong"] });
      },
    });

  return {
    lastPlayedSong: lastPlayedSong ?? null,
    lastPlayedSongId,
    loadingLastPlayed,
    updateLastPlayedSong,
    updatingLastPlayedSong,
    refetchLastPlayedSong,
  };
};

export default useLastPlayedSong;
