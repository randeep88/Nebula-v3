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
import MediaSection from "@/components/custom/TrendingSongList";
import {
  useFeaturedPlaylists,
  useNewReleases,
  useTrending,
} from "@/src/hooks/useHomeFeeds.ts";
import TrendingSongList from "@/components/custom/TrendingSongList";
import FeaturedPlaylistList from "@/components/custom/FeaturedPlaylistList";
import NewReleasesList from "@/components/custom/NewReleasesList";
import DailyMixList from "@/components/custom/DailyMixList";

const HomeContent = () => {
  const { playSong, togglePlayPause, activeItem, playing } = usePlayer();

  const { addRecent, recents } = useRecentStore();

  const recentSongs = recents.map((item) => {
    if (item.type === "song") return item.data;
  });

  const { updateLastPlayedSong } = useLastPlayedSong();
  const { isOffline } = useNetworkStatus();
  const insets = useSafeAreaInsets();
  const router = useRouter();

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

  if (isOffline) return <OfflineState />;

  return (
    <ScrollView
      showsHorizontalScrollIndicator={false}
      showsVerticalScrollIndicator={false}
      className="flex-1 bg-background"
      contentContainerStyle={{
        paddingTop: insets.top + 16,
        paddingBottom: 200,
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

      <TrendingSongList language="punjabi" title="Punjabi Hits" />
      <TrendingSongList language="hindi" title="Hindi Hits" />
      <TrendingSongList language="english" title="Global Hits" />

      <FeaturedPlaylistList title="Featured Playlists" />

      <NewReleasesList title="New Releases" />

      <MoreLikeThis />

      <SuggestedSongsList />

      <RecentsList onPress={handleRecentPress} />

      <DailyMixList  />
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
