import { FlatList, useWindowDimensions, View } from "react-native";
import { Loader, ScrollFade, Text } from "panelui-native";
import Animated, {
  FadeInDown,
  FadeOut,
  LinearTransition,
} from "react-native-reanimated";

import useSuggestedSongs from "@/src/hooks/useSuggestedSongs";
import MediaCard from "./MediaCard";
import { usePlayer } from "@/src/hooks/usePlayer";
import useLastPlayedSong from "@/src/hooks/useLastPlayedSong";
import { getSongId, toSongRecent } from "@/src/utils/songUtils";
import { useRecentStore } from "@/src/store/useRecentStore";

type Props = {
  title?: string;
};

const MoreLikeThis = ({ title = "More Like This" }: Props) => {
  const { width } = useWindowDimensions();
  const cardWidth = Math.max(110, width * 0.1);

  const { playSong } = usePlayer();
  const { updateLastPlayedSong } = useLastPlayedSong();
  const { addRecent } = useRecentStore();

  const { currentSong } = usePlayer();
  const { suggestedSongs, isPending } = useSuggestedSongs(currentSong?.id);

  const handleMoreLikeThisSongsPress = (item: any) => {
    playSong(item, suggestedSongs);
    updateLastPlayedSong(getSongId(item));
    addRecent(toSongRecent(item));
  };

  if (!currentSong) return null;

  return (
    <View className="gap-2">
      <View className="px-4">
        <Text className="text-white font-bold text-lg tracking-tight">
          {title}
        </Text>
      </View>

      {isPending && !suggestedSongs?.length ? (
        <View className="h-40 items-center justify-center">
          <Loader variant="bouncing-bars" color="white" />
        </View>
      ) : (
        <ScrollFade size={10}>
          <FlatList
            key={currentSong.id}
            horizontal
            data={suggestedSongs}
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{
              gap: 16,
              paddingHorizontal: 16,
            }}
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
                  onPress={() => handleMoreLikeThisSongsPress(item)}
                />
              </Animated.View>
            )}
          />
        </ScrollFade>
      )}
    </View>
  );
};

export default MoreLikeThis;
