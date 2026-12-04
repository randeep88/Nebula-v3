import { useLocalSearchParams, useRouter } from "expo-router";
import { FlatList, ScrollView, useWindowDimensions, View } from "react-native";
import { Button, Loader, Text } from "panelui-native";
import { ChevronLeft } from "lucide-react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import MediaCard from "@/components/custom/MediaCard";
import Songs from "@/components/custom/Songs";
import { usePlayer } from "@/src/hooks/usePlayer";
import useLastPlayedSong from "@/src/hooks/useLastPlayedSong";
import { useRecentStore } from "@/src/store/useRecentStore";
import { getSongId, toSongRecent } from "@/src/utils/songUtils";
import { getMediaRoute, toRecentItem } from "@/src/utils/toRecentItem";
import {
  useFeaturedPlaylists,
  useNewReleases,
  useTrending,
} from "@/src/hooks/useHomeFeeds.ts";
import { fetchSongByLink } from "@/src/utils/fetchSongByLink";
import { useQueryClient } from "@tanstack/react-query";

const titleMap: Record<string, string> = {
  "new-releases": "New Releases",
  "trending-punjabi": "Punjabi Hits",
  "trending-hindi": "Hindi Hits",
  "trending-english": "Global Hits",
  "featured-playlists": "Featured Playlists",
};

const mediaType = (item: any): "album" | "artist" | "playlist" =>
  item.type === "artist"
    ? "artist"
    : item.type === "album"
      ? "album"
      : "playlist";

const SeeAllScreen = () => {
  const queryClient = useQueryClient();
  const insets = useSafeAreaInsets();
  const { type } = useLocalSearchParams<{ type: string }>();
  const router = useRouter();
  const { width: screenWidth } = useWindowDimensions();
  const gap = 16;
  const itemWidth = (screenWidth - 32 - gap) / 2;

  const newReleasesQuery = useNewReleases();
  const featuredQuery = useFeaturedPlaylists();

  const language =
    type === "trending-hindi"
      ? "hindi"
      : type === "trending-english"
        ? "english"
        : "punjabi";

  const trendingQuery = useTrending(language);

  const isFeaturedQuery = type === "featured-playlists";
  const isNewReleases = type === "new-releases";
  const isTrending = type?.startsWith("trending-");

  const data: any[] = isFeaturedQuery
    ? (featuredQuery.data ?? [])
    : isNewReleases
      ? (newReleasesQuery.data ?? [])
      : isTrending
        ? (trendingQuery.data ?? [])
        : [];

  const isPending = isFeaturedQuery
    ? featuredQuery.isPending
    : isNewReleases
      ? newReleasesQuery.isPending
      : isTrending
        ? trendingQuery.isPending
        : false;

  const { playSong } = usePlayer();
  const { updateLastPlayedSong } = useLastPlayedSong();
  const { addRecent } = useRecentStore();

  const songs = data.filter((item) => item.type === "song" && item.id);
  const mediaItems = data.filter((item) => item.type !== "song" && item.id);

  const handlePlaySong = async (item: any) => {
    if (item.type === "song") {
      try {
        const song = await fetchSongByLink(queryClient, item.url);
        addRecent(toSongRecent(song));
        playSong(song);
        updateLastPlayedSong(getSongId(song));
      } catch (error) {
        console.log("Queue creation failed:", error);
      }
      return;
    }

    addRecent(item);
    router.push(getMediaRoute(item.type, item.id, "home") as any);
  };

  const handleMediaPress = (item: any) => {
    addRecent(item);
    router.push(getMediaRoute(mediaType(item), String(item.id), "home") as any);
  };

  if (isPending) {
    return (
      <View className="flex-1 bg-background items-center justify-center">
        <Loader
          variant="bouncing-bars"
          color="white"
          className="h-full w-full"
        />
      </View>
    );
  }

  return (
    <View className="flex-1 bg-background">
      <View
        className="flex-row items-center gap-3 px-4 pb-4"
        style={{ paddingTop: insets.top + 16 }}
      >
        <Button
          onPress={() => router.back()}
          variant="secondary"
          className="rounded-full size-5"
        >
          <ChevronLeft color="white" size={25} />
        </Button>

        <Text className="text-white text-2xl font-bold">
          {titleMap[type] ?? "Explore"}
        </Text>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 300 }}
      >
        {songs.length > 0 && (
          <View className="px-4">
            {isNewReleases && (
              <Text className="text-white font-bold text-lg mb-2">Songs</Text>
            )}
            <FlatList
              scrollEnabled={false}
              disableVirtualization
              data={songs}
              keyExtractor={(item: any) => `song-${item.id}`}
              renderItem={({ item }) => (
                <Songs
                  showOptions={false}
                  item={item}
                  handlePlaySong={handlePlaySong}
                />
              )}
            />
          </View>
        )}

        {mediaItems.length > 0 && (
          <View className="px-4 flex-1">
            {isNewReleases && (
              <Text className="text-white font-bold text-lg mb-3 mt-5">
                Albums
              </Text>
            )}
            <FlatList
              scrollEnabled={false}
              data={mediaItems}
              numColumns={2}
              columnWrapperStyle={{ gap: 16 }}
              ItemSeparatorComponent={() => <View className="h-4" />}
              showsVerticalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
              keyExtractor={(item, index) => item.id ?? String(index)}
              initialNumToRender={16}
              maxToRenderPerBatch={5}
              windowSize={5}
              updateCellsBatchingPeriod={50}
              removeClippedSubviews
              renderItem={({ item }) => {
                return (
                  <MediaCard
                    item={item}
                    type={mediaType(item)}
                    width={itemWidth}
                    onPress={() => handleMediaPress(item)}
                  />
                );
              }}
            />
          </View>
        )}

        {songs.length === 0 && mediaItems.length === 0 && (
          <Text className="text-white/50 text-center mt-10">
            No items available
          </Text>
        )}
      </ScrollView>
    </View>
  );
};

export default SeeAllScreen;
