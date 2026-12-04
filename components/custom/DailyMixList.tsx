import { useMemo } from "react";
import { FlatList, useWindowDimensions, View } from "react-native";
import { Button, Loader, ScrollFade, Text } from "panelui-native";
import Animated, {
  FadeInDown,
  FadeOut,
  LinearTransition,
} from "react-native-reanimated";
import MediaCard from "./MediaCard";
import { usePlayer } from "@/src/hooks/usePlayer";
import useLastPlayedSong from "@/src/hooks/useLastPlayedSong";
import { getSongId, toSongRecent } from "@/src/utils/songUtils";
import { useRecentStore } from "@/src/store/useRecentStore";
import { useRouter } from "expo-router";
import { AudioLines, EighthNote, Shuffle } from "lucide-react-native";
import { useLibrary } from "@/src/hooks/useLibrary";
import EmptyView from "./EmptyView";

const seededRandom = (seed: number) => {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

const getDailySeed = () => {
  const d = new Date();
  return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate();
};

const dailyShuffle = (list: any[]) => {
  const arr = [...list];
  const random = seededRandom(getDailySeed());
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
};

const DailyMixList = () => {
  const { width } = useWindowDimensions();
  const cardWidth = Math.max(110, width * 0.1);
  const { playSong, playShuffled, togglePlayPause, activeItem, playing } =
    usePlayer();

  const { libraryItems, isLoading } = useLibrary();

  const dailyMix = useMemo(() => {
    const songs = (libraryItems || [])
      .filter((entry: any) => entry.type === "song" && entry.success)
      .map((entry: any) => entry.data?.[0])
      .filter(Boolean);
    return dailyShuffle(songs).slice(0, 15);
  }, [libraryItems]);

  const playMix = () => playShuffled(dailyMix);

  const { updateLastPlayedSong } = useLastPlayedSong();
  const { addRecent } = useRecentStore();
  const router = useRouter();

  const handlePress = async (item: any) => {
    playSong(item, dailyMix);
    updateLastPlayedSong(getSongId(item));
    addRecent(toSongRecent(item));
  };

  if (!dailyMix) return null;

  return (
    <View>
      {isLoading ? (
        <View className="h-full mx-4">
          <Loader
            variant="bouncing-bars"
            color="white"
            className="h-full w-full"
          />
        </View>
      ) : (
        <>
          {dailyMix.length === 0 && (
            <View className="items-center jusitfy-center bg-accent rounded-2xl mx-4">
              <EmptyView
                className="m-10"
                fill
                icon={<EighthNote size={18} color="gray" />}
                title=" Your Daily Mix is waiting"
                description="Add some songs to your library and a fresh mix will show up here
                every day."
                actions={[
                  {
                    label: "Find Your Sound",
                    icon: <AudioLines size={18} color="white" />,
                    onPress: () => router.push("/(tabs)/(search)"),
                  },
                ]}
              />
            </View>
          )}
          {dailyMix.length > 0 && (
            <View className="mb-6">
              <View className="flex-row items-center justify-between mb-2 px-4">
                <View>
                  <Text className="text-white font-bold text-lg tracking-tight">
                    Daily Mix
                  </Text>
                  <Text className="text-white/50 text-xs font-normal">
                    Fresh from your library, every day
                  </Text>
                </View>
                <Button
                  size="xs"
                  variant="secondary"
                  onPress={playMix}
                  className="rounded-full"
                >
                  <Shuffle size={13} color="white" />
                  Shuffle play
                </Button>
              </View>

              <ScrollFade size={10}>
                <FlatList
                  initialNumToRender={10}
                  maxToRenderPerBatch={5}
                  windowSize={5}
                  updateCellsBatchingPeriod={50}
                  removeClippedSubviews
                  horizontal
                  data={dailyMix}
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
                        onPress={() => handlePress(item)}
                      />
                    </Animated.View>
                  )}
                />
              </ScrollFade>
            </View>
          )}
        </>
      )}
    </View>
  );
};

export default DailyMixList;
