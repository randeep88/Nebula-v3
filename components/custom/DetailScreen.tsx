import { useEffect, useRef, useState } from "react";
import {
  Animated,
  FlatList,
  Image,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from "react-native";
import { Button, Loader, ScrollFade } from "panelui-native";
import { useRouter } from "expo-router";
import { ChevronLeft, Shuffle } from "lucide-react-native";
import MaterialCommunityIcons from "@expo/vector-icons/MaterialCommunityIcons";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { LinearGradient } from "expo-linear-gradient";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useCSSVariable } from "uniwind";
import Songs from "./Songs";
import MediaCard from "./MediaCard";
import { usePlayer } from "@/src/hooks/usePlayer";
import useLastPlayedSong from "@/src/hooks/useLastPlayedSong";
import { Empty } from "./EmptyView";
import ExpandableSearch from "./ExpandableSearch";
import { getImageUrl } from "@/src/utils/imageUtils";
import { useRecentStore } from "@/src/store/useRecentStore";
import { toSongRecent } from "@/src/utils/songUtils";
import { toRecentItem } from "@/src/utils/toRecentItem";

const BG_COLOR = "#131314";
const BAR_HEIGHT = 56;
const COVER_HEIGHT = 420;
const ART_SIZE = 190;

type SongRowProps = {
  isAlbum?: boolean;
  isArtist?: boolean;
  showAddButton?: boolean;
  showAddedToLiked?: boolean;
  playlistId?: string;
  showRemoveFromPlaylist?: boolean;
};

export type DetailSection = {
  title: string;
  type: "album" | "artist" | "playlist";
  data: any[];
  onPressItem?: (item: any) => void;
};

type Props = {
  type: string;
  title: string;
  uri?: any;
  localImage?: any;
  songs: any[];
  isLoading?: boolean;
  subtitle?: string;
  verified?: boolean;
  inLibrary?: boolean;
  onToggleLibrary?: () => void;
  libraryLoading?: boolean;
  songsTitle?: string;
  songProps?: SongRowProps;
  sections?: DetailSection[];
  emptyLabel?: string;
  emptyDescription?: string;
};

const filterSongs = (songs: any[], query: string) => {
  const q = query.trim().toLowerCase();
  if (!q) return songs;

  return songs.filter((song: any) =>
    [song?.name, song?.artist, song?.album]
      .filter((value): value is string => typeof value === "string")
      .some((value) => value.toLowerCase().includes(q)),
  );
};

const DetailScreen = ({
  type,
  title,
  uri,
  localImage,
  songs,
  isLoading = false,
  subtitle,
  verified = false,
  inLibrary = false,
  onToggleLibrary,
  libraryLoading = false,
  songsTitle,
  songProps,
  sections,
  emptyLabel = "songs",
  emptyDescription,
}: Props) => {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const cardWidth = Math.max(140, width * 0.4);
  const accent = (useCSSVariable("--color-primary") as string) ?? "#00C0D0";
  const scrollY = useRef(new Animated.Value(0)).current;

  const addRecent = useRecentStore((s) => s.addRecent);

  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [isTopBarVisible, setIsTopBarVisible] = useState(false);

  const isLikedSongs = title === "Liked Songs";
  const isDownloads = title === "My Downloads";
  const showSearch = isLikedSongs || isDownloads;

  const { playSong, playShuffled, togglePlayPause, playing, currentSong } =
    usePlayer();
  const { updateLastPlayedSong } = useLastPlayedSong();

  const resolvedUri = getImageUrl(uri);
  const imageSource = localImage
    ? localImage
    : resolvedUri
      ? { uri: resolvedUri }
      : undefined;

  const songList = songs ?? [];
  const displaySongs = showSearch
    ? filterSongs(songList, searchQuery)
    : songList;
  const isSearching = showSearch && searchQuery.trim().length > 0;

  const isCurrentList = songList.some(
    (song: any) => song?.id && song.id === currentSong?.id,
  );
  const visibleSections = (sections ?? []).filter(
    (section) => section.data?.length > 0,
  );

  const handlePlaySong = (song: any) => {
    playSong(song, songList);
    updateLastPlayedSong(song?.id);
    addRecent(toSongRecent(song));
  };

  const handlePlayPress = () => {
    if (isCurrentList) togglePlayPause();
    else if (songList.length > 0) handlePlaySong(songList[0]);
  };

  const handleSearchExpandChange = (open: boolean) => {
    setSearchOpen(open);
    if (!open) setSearchQuery("");
  };

  const barBgOpacity = scrollY.interpolate({
    inputRange: [0, COVER_HEIGHT - BAR_HEIGHT - insets.top - 100],
    outputRange: [0, 1],
    extrapolate: "clamp",
  });

  const barTitleOpacity = scrollY.interpolate({
    inputRange: [COVER_HEIGHT * 0.5, COVER_HEIGHT - BAR_HEIGHT - insets.top],
    outputRange: [0, 1],
    extrapolate: "clamp",
  });

  const searchBarOpacity = barTitleOpacity.interpolate({
    inputRange: [0, 0.5],
    outputRange: [1, 0],
    extrapolate: "clamp",
  });

  useEffect(() => {
    const id = scrollY.addListener(({ value }) => {
      const threshold = COVER_HEIGHT - BAR_HEIGHT - insets.top - 40;
      setIsTopBarVisible(value >= threshold);
    });

    return () => {
      scrollY.removeListener(id);
    };
  }, [scrollY, insets.top]);

  useEffect(() => {
    if (isTopBarVisible && searchOpen) {
      setSearchOpen(false);
      setSearchQuery("");
    }
  }, [isTopBarVisible, searchOpen]);

  return (
    <View className="flex-1 bg-background">
      <Animated.ScrollView
        onScroll={Animated.event(
          [{ nativeEvent: { contentOffset: { y: scrollY } } }],
          { useNativeDriver: true },
        )}
        scrollEventThrottle={16}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 160 }}
      >
        <View
          style={{
            paddingTop: insets.top + BAR_HEIGHT,
            paddingHorizontal: 16,
            paddingBottom: 20,
            overflow: "hidden",
          }}
        >
          <Image
            source={imageSource}
            blurRadius={35}
            resizeMode="cover"
            style={StyleSheet.absoluteFill}
          />
          <LinearGradient
            colors={[
              "rgba(19,19,20,0)",
              "rgba(19,19,20,0.15)",
              "rgba(19,19,20,0.55)",
              BG_COLOR,
            ]}
            locations={[0, 0.4, 0.75, 1]}
            style={StyleSheet.absoluteFill}
          />

          <View className="items-center mb-5">
            <Image
              source={imageSource}
              style={{ width: ART_SIZE, height: ART_SIZE, borderRadius: 12 }}
              resizeMode="cover"
            />
          </View>

          <View className="flex-row items-center justify-between">
            <View className="flex-1 min-w-0 pr-2">
              <Text numberOfLines={3} className="text-white text-2xl font-bold">
                {title}
              </Text>

              <View className="flex-row items-center gap-1">
                {verified && (
                  <MaterialIcons name="verified" color="#3b82f6" size={15} />
                )}
                <Text className="text-white/60">
                  {subtitle ??
                    `${type} • ${songList.length} ${songList.length === 1 ? "song" : "songs"}`}
                </Text>
              </View>
            </View>

            <View className="flex-row items-center justify-end gap-1">
              {onToggleLibrary && (
                <Button
                  variant="ghost"
                  className="rounded-full p-0"
                  disabled={libraryLoading}
                  onPress={onToggleLibrary}
                >
                  <MaterialCommunityIcons
                    name={inLibrary ? "check-circle" : "plus-circle-outline"}
                    color={inLibrary ? accent : "white"}
                    size={32}
                  />
                </Button>
              )}

              {songList.length > 1 && (
                <Button
                  variant="ghost"
                  className="rounded-full p-0"
                  onPress={() => playShuffled(songList)}
                >
                  <Shuffle size={24} color="white" />
                </Button>
              )}

              <Button
                variant="ghost"
                className="rounded-full p-0"
                disabled={songList.length === 0}
                onPress={handlePlayPress}
              >
                <MaterialCommunityIcons
                  name={
                    isCurrentList && playing ? "pause-circle" : "play-circle"
                  }
                  color="white"
                  size={60}
                />
              </Button>
            </View>
          </View>
        </View>

        <View style={{ gap: 20 }}>
          {isLoading ? (
            <View className="py-20 mx-4">
              <Loader
                variant="bouncing-bars"
                color="white"
                className="h-full w-full"
              />
            </View>
          ) : songList.length === 0 && visibleSections.length === 0 ? (
            <Empty description={emptyDescription} label={emptyLabel} />
          ) : (
            <>
              {songList.length > 0 && (
                <View className="px-4">
                  {songsTitle ? (
                    <Text className="text-white font-bold text-lg mb-1">
                      {songsTitle}
                    </Text>
                  ) : null}

                  {isSearching && displaySongs.length === 0 ? (
                    <Text className="text-white/60 py-6 text-center">
                      No matching songs for "{searchQuery.trim()}"
                    </Text>
                  ) : (
                    <FlatList
                      scrollEnabled={false}
                      data={displaySongs}
                      showsVerticalScrollIndicator={false}
                      keyboardShouldPersistTaps="handled"
                      keyExtractor={(item, index) => String(item.id ?? index)}
                      renderItem={({ item }) => (
                        <Songs
                          item={item}
                          handlePlaySong={handlePlaySong}
                          {...songProps}
                        />
                      )}
                    />
                  )}
                </View>
              )}

              {visibleSections.map((section) => (
                <View key={section.title}>
                  <Text className="text-white font-bold text-lg mb-1 px-4">
                    {section.title}
                  </Text>
                  <ScrollFade size={10}>
                    <FlatList
                      horizontal
                      data={section.data}
                      showsHorizontalScrollIndicator={false}
                      contentContainerStyle={{ gap: 16, paddingHorizontal: 16 }}
                      keyExtractor={(item, index) => String(item.id ?? index)}
                      renderItem={({ item }) => (
                        <MediaCard
                          item={item}
                          type={section.type}
                          width={cardWidth}
                          onPress={() => {
                            section.onPressItem?.(item);
                            addRecent(toRecentItem(item, section.type));
                          }}
                        />
                      )}
                    />
                  </ScrollFade>
                </View>
              ))}
            </>
          )}
        </View>
      </Animated.ScrollView>

      <View
        pointerEvents="box-none"
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          height: insets.top + BAR_HEIGHT,
          paddingTop: insets.top,
          flexDirection: "row",
          alignItems: "center",
          paddingHorizontal: 16,
          gap: 3,
          zIndex: 10,
        }}
      >
        {imageSource ? (
          <Animated.View
            pointerEvents="none"
            style={[
              StyleSheet.absoluteFill,
              { overflow: "hidden", opacity: barBgOpacity },
            ]}
          >
            <Image
              source={imageSource}
              blurRadius={35}
              resizeMode="cover"
              style={{
                position: "absolute",
                top: 0,
                left: 0,
                width,
                height: COVER_HEIGHT,
              }}
            />
            <View style={StyleSheet.absoluteFill} />
          </Animated.View>
        ) : null}

        <Button
          onPress={() => {
            if (searchOpen) handleSearchExpandChange(false);
            else router.back();
          }}
          variant="secondary"
          className="rounded-full size-5"
        >
          <ChevronLeft color="white" size={25} />
        </Button>

        <View style={{ flex: 1, height: 43, justifyContent: "center" }}>
          {showSearch && (
            <Animated.View
              pointerEvents={isTopBarVisible ? "none" : "auto"}
              style={[
                StyleSheet.absoluteFill,
                { opacity: searchBarOpacity, zIndex: 1 },
              ]}
            >
              <ExpandableSearch
                placeholder="Search songs..."
                size={43}
                value={searchQuery}
                onChange={setSearchQuery}
                onSubmit={() => {}}
                onExpandChange={handleSearchExpandChange}
              />
            </Animated.View>
          )}

          <Animated.View
            pointerEvents={isTopBarVisible ? "box-none" : "none"}
            style={[
              StyleSheet.absoluteFill,
              {
                flexDirection: "row",
                alignItems: "center",
                opacity: barTitleOpacity,
                zIndex: 2,
                elevation: 2,
              },
            ]}
          >
            <Text
              numberOfLines={1}
              pointerEvents="none"
              style={{
                flex: 1,
                textAlign: "center",
                color: "white",
                fontSize: 18,
                fontWeight: "600",
              }}
            >
              {title}
            </Text>

            <View style={{ width: 44, alignItems: "flex-end" }}>
              <Button
                variant="secondary"
                className="rounded-full p-0"
                disabled={songList.length === 0}
                onPress={handlePlayPress}
              >
                <MaterialCommunityIcons
                  name={isCurrentList && playing ? "pause" : "play"}
                  color="white"
                  size={25}
                />
              </Button>
            </View>
          </Animated.View>
        </View>
      </View>
    </View>
  );
};

export default DetailScreen;
