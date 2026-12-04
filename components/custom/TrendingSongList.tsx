import { useState } from "react";
import {
  Alert,
  FlatList,
  Pressable,
  useWindowDimensions,
  View,
} from "react-native";
import { Button, Loader, ScrollFade, Text } from "panelui-native";
import Animated, {
  FadeInDown,
  FadeOut,
  LinearTransition,
} from "react-native-reanimated";

import { useQueryClient } from "@tanstack/react-query";

import MediaCard from "./MediaCard";
import { usePlayer } from "@/src/hooks/usePlayer";
import useLastPlayedSong from "@/src/hooks/useLastPlayedSong";
import { getSongId, toSongRecent } from "@/src/utils/songUtils";
import { useRecentStore } from "@/src/store/useRecentStore";
import { getMediaRoute } from "@/src/utils/toRecentItem";
import { useRouter } from "expo-router";
import { useTrending } from "@/src/hooks/useHomeFeeds.ts";
import { fetchSongByLink } from "@/src/utils/fetchSongByLink";

type Props = {
  title?: string;
  language: "punjabi" | "hindi" | "english";
};

const TrendingSongList = ({ title, language = "punjabi" }: Props) => {
  const { width } = useWindowDimensions();
  const cardWidth = Math.max(110, width * 0.1);

  const queryClient = useQueryClient();

  const trendingQuery = useTrending(language);
  const trending = trendingQuery.data ?? [];

  const { playSong, isSongPlaying } = usePlayer();
  const { updateLastPlayedSong } = useLastPlayedSong();
  const { addRecent } = useRecentStore();
  const router = useRouter();

  const handlePress = async (item: any) => {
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

  if (trendingQuery.isPending || trending.length === 0) return null;

  return (
    <View className="gap-2">
      <View className="px-4">
        <Text className="text-white font-bold text-lg tracking-tight">
          {title}
        </Text>
      </View>

      <ScrollFade size={10}>
        <FlatList
          initialNumToRender={10}
          maxToRenderPerBatch={5}
          windowSize={5}
          updateCellsBatchingPeriod={50}
          removeClippedSubviews
          horizontal
          data={trending.slice(0, 10)}
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{
            gap: 16,
            paddingHorizontal: 16,
          }}
          keyExtractor={(item: any) => `${item.type}-${item.id}`}
          renderItem={({ item, index }) => (
            <Animated.View
              entering={FadeInDown.delay(index * 45)
                .duration(350)
                .springify()}
              exiting={FadeOut.duration(180)}
              layout={LinearTransition.springify()}
            >
              <MediaCard
                item={item}
                width={cardWidth}
                type={item.type}
                isPlaying={isSongPlaying(item)}
                onPress={() => handlePress(item)}
              />
            </Animated.View>
          )}
          //@ts-ignore
          ListFooterComponent={
            trending.length > 10 ? (
              <Button
                size="sm"
                variant="secondary"
                onPress={() =>
                  router.push(`/see-all/trending-${language}` as any)
                }
                style={{ width: cardWidth, aspectRatio: 1 }}
                className="items-center justify-center"
              >
                See All
              </Button>
            ) : null
          }
        />
      </ScrollFade>
    </View>
  );
};

export default TrendingSongList;
