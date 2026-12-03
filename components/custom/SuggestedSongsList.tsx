import { FlatList, useWindowDimensions, View } from "react-native";
import { Loader, ScrollFade, Text } from "panelui-native";
import { RecentItem, useRecentStore } from "@/src/store/useRecentStore";
import useSuggestedSongs from "@/src/hooks/useSuggestedSongs";
import MediaCard from "./MediaCard";
import { useEffect } from "react";
import Animated, {
  FadeInDown,
  FadeOut,
  LinearTransition,
} from "react-native-reanimated";
import { usePlayer } from "@/src/hooks/usePlayer";
import useLastPlayedSong from "@/src/hooks/useLastPlayedSong";
import { getSongId, toSongRecent } from "@/src/utils/songUtils";

type Props = {
  title?: string;
};

const SuggestedSongsList = ({ title = "Suggested For You" }: Props) => {
  const { width } = useWindowDimensions();
  const cardWidth = Math.max(110, width * 0.1);
  const { playSong } = usePlayer();
  const { updateLastPlayedSong } = useLastPlayedSong();
  const { addRecent, recents } = useRecentStore();

  const recommendationSeedId = useRecentStore(
    (state) => state.recommendationSeedId,
  );

  const refreshRecommendationSeed = useRecentStore(
    (state) => state.refreshRecommendationSeed,
  );

  useEffect(() => {
    refreshRecommendationSeed();
  }, [refreshRecommendationSeed]);

  const { suggestedSongs, isPending } = useSuggestedSongs(recommendationSeedId);

  const handleSuggestedSongsPress = (item: any) => {
    playSong(item, suggestedSongs);
    updateLastPlayedSong(getSongId(item));
    addRecent(toSongRecent(item));
  };

  if (recents.length > 0 && isPending) {
    return (
      <View className="gap-2">
        <View className="px-4">
          <Text className="text-white font-bold text-lg tracking-tight">
            {title}
          </Text>
        </View>
        <View className="h-40 items-center justify-center">
          <Loader variant="bouncing-bars" color="white" />
        </View>
      </View>
    );
  }

  if (!suggestedSongs?.length) return null;

  return (
    <View className="gap-2">
      <View className="flex-row items-center justify-between px-4">
        <Text className="text-white font-bold text-lg tracking-tight">
          {title}
        </Text>
      </View>

      <ScrollFade size={10}>
        <FlatList
          horizontal
          data={suggestedSongs}
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ gap: 16, paddingHorizontal: 16 }}
          keyExtractor={(item) => `${item.type}-${item.id}`}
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
                type="song"
                onPress={() => handleSuggestedSongsPress(item)}
              />
            </Animated.View>
          )}
        />
      </ScrollFade>
    </View>
  );
};

export default SuggestedSongsList;
