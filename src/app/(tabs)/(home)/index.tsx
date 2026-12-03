import TitleBar from "@/components/custom/TitleBar";
import { useLibrary } from "@/src/hooks/useLibrary";
import { useRouter } from "expo-router";
import { AudioLines, EighthNote, Shuffle } from "lucide-react-native";
import { Button, Item, Loader } from "panelui-native";
import { useMemo } from "react";
import { FlatList, Image, ScrollView, Text, View } from "react-native";
import { getMediaRoute } from "@/src/utils/toRecentItem";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { usePlayer } from "@/src/hooks/usePlayer";
import MaterialCommunityIcons from "@expo/vector-icons/MaterialCommunityIcons";
import { useNetworkStatus } from "@/src/hooks/useNetworkStatus";
import OfflineState from "@/components/custom/OfflineState";
import EmptyView from "@/components/custom/EmptyView";
import Songs from "@/components/custom/Songs";
import RecentsList from "@/components/custom/RecentsList";
import { RecentItem, useRecentStore } from "@/src/store/useRecentStore";
import useLastPlayedSong from "@/src/hooks/useLastPlayedSong";
import { getSongId, toSongRecent } from "@/src/utils/songUtils";
import SuggestedSongsList from "@/components/custom/SuggestedSongsList";
import MoreLikeThis from "@/components/custom/MoreLikeThis";
import Animated, { FadeInDown, FadeOutUp } from "react-native-reanimated";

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

const HomeContent = () => {
  const { playSong, playShuffled, togglePlayPause, activeItem, playing } =
    usePlayer();

  const { addRecent, recents } = useRecentStore();

  const recentSongs = recents.map((item) => {
    if (item.type === "song") return item.data;
  });

  const { updateLastPlayedSong } = useLastPlayedSong();
  const { isOffline } = useNetworkStatus();
  const insets = useSafeAreaInsets();
  const router = useRouter();

  const { libraryItems, isLoading } = useLibrary();

  const recent = [
    {
      name: "Liked Songs",
      image: require("../../../../assets/images/lb.png"),
      onpress: () => router.push("/(tabs)/(home)/LikedSongs"),
    },
    {
      name: "Your Playlists",
      image: require("../../../../assets/images/pb.png"),
      onpress: () => router.push("/(tabs)/(playlist)"),
    },
  ];

  const handleRecentPress = (item: RecentItem) => {
    addRecent(item);

    if (item.type === "song") {
      if (!item.data) return;
      playSong(item.data, [...recentSongs]);
      updateLastPlayedSong(getSongId(item.data));
      return;
    }

    router.push(getMediaRoute(item.type, item.id, "home") as any);
  };

  const dailyMix = useMemo(() => {
    const songs = (libraryItems || [])
      .filter((entry: any) => entry.type === "song" && entry.success)
      .map((entry: any) => entry.data?.[0])
      .filter(Boolean);
    return dailyShuffle(songs).slice(0, 15);
  }, [libraryItems]);

  const playMix = () => playShuffled(dailyMix);

  if (isOffline) return <OfflineState />;

  return (
    <ScrollView
      showsHorizontalScrollIndicator={false}
      showsVerticalScrollIndicator={false}
      className="flex-1 bg-background"
      contentContainerStyle={{
        paddingTop: insets.top + 16,
        paddingBottom: 150,
        gap: 20,
      }}
    >
      <View className="px-4">
        <TitleBar tab="Home" />
      </View>

      <View className="flex-row justify-center gap-3 w-fit px-5.5">
        {recent.map((item: any, index: number) => (
          <Item
            key={index}
            variant="muted"
            className="p-0 w-[50%]"
            onPress={() => item.onpress()}
          >
            <Item.Media variant="image" className="rounded-e-none">
              <Image
                source={item.image}
                style={{ objectFit: "contain", width: "100%" }}
              />
            </Item.Media>
            <Item.Content>
              <Item.Title className="text-sm">{item.name}</Item.Title>
            </Item.Content>
          </Item>
        ))}
      </View>

      {activeItem && (
        <Animated.View
          entering={FadeInDown.duration(300)}
          exiting={FadeOutUp.duration(200)}
        >
          <View className="px-4">
            <Item variant="muted" className="p-0">
              <Item.Media variant="image" className="size-17 rounded-e-none">
                <Image
                  source={{
                    uri: activeItem?.artworkUrl
                      ? String(activeItem.artworkUrl)
                      : undefined,
                  }}
                  style={{
                    width: "100%",
                    height: "100%",
                    resizeMode: "contain",
                  }}
                />
              </Item.Media>
              <Item.Content className="gap-0">
                <View className="flex-row items-center gap-1">
                  {playing ? (
                    <Image
                      source={require("@/assets/images/gif1.gif")}
                      style={{ width: 9, height: 9 }}
                      resizeMode="contain"
                    />
                  ) : (
                    <View className="size-2 bg-primary" />
                  )}
                  <Text className="text-primary text-xs font-semibold">
                    {playing ? "Listening now" : "Continue listening"}
                  </Text>
                </View>
                <Item.Title
                  className="font-semibold text-base"
                  numberOfLines={1}
                >
                  {activeItem?.title}
                </Item.Title>
                <Item.Description
                  numberOfLines={1}
                  className="text-xs text-white/60"
                >
                  {activeItem?.artist}
                </Item.Description>
              </Item.Content>
              <Item.Actions className="pe-2">
                <Button
                  variant="ghost"
                  className="rounded-full p-0"
                  onPress={togglePlayPause}
                >
                  <MaterialCommunityIcons
                    name={playing ? "pause" : "play"}
                    color="white"
                    size={30}
                  />
                </Button>
              </Item.Actions>
            </Item>
          </View>
        </Animated.View>
      )}

      <MoreLikeThis />

      <SuggestedSongsList />

      <RecentsList onPress={handleRecentPress} />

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
            <View className="mb-6 px-4">
              <View className="flex-row items-center justify-between mb-2">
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

              <FlatList
                scrollEnabled={false}
                data={dailyMix}
                showsVerticalScrollIndicator={false}
                keyboardShouldPersistTaps="handled"
                keyExtractor={(item, index) => item.id ?? String(index)}
                initialNumToRender={8}
                maxToRenderPerBatch={5}
                windowSize={5}
                updateCellsBatchingPeriod={50}
                removeClippedSubviews
                renderItem={({ item }) => (
                  <Songs
                    item={item}
                    handlePlaySong={(song: any) => {
                      playSong(song, dailyMix);
                      updateLastPlayedSong(getSongId(song));
                      addRecent(toSongRecent(song));
                    }}
                    showAddButton={false}
                  />
                )}
              />
            </View>
          )}
        </>
      )}
    </ScrollView>
  );
};

const Home = () => {
  const { isOffline } = useNetworkStatus();

  if (isOffline) {
    return <OfflineState />;
  }

  return <HomeContent />;
};

export default Home;
