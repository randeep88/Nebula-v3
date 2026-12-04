import { useEffect, useMemo, useRef, useState } from "react";
import {
  Image,
  StyleSheet,
  useWindowDimensions,
  View,
  Text,
  ScrollView,
  FlatList,
  Pressable,
} from "react-native";
import { useRouter } from "expo-router";
import { RepeatMode, useProgress } from "@rntp/player";
import { ChevronDown, ChevronUp, ListMusic } from "lucide-react-native";
import { Button, Item, Marquee, Separator, Tooltip } from "panelui-native";
import {
  Gesture,
  GestureDetector,
  GestureHandlerRootView,
} from "react-native-gesture-handler";
import Animated, {
  FadeIn,
  FadeOut,
  LinearTransition,
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useDownload } from "@/src/hooks/useDownload";
import { useLibrary } from "@/src/hooks/useLibrary";
import { usePlayer } from "@/src/hooks/usePlayer";
import Slider from "@react-native-community/slider";
import { formatDuration } from "../utils/formatDuration";
import MaterialCommunityIcons from "@expo/vector-icons/MaterialCommunityIcons";
import QueueSheet from "@/components/custom/QueueSheet";
import { useAudioQuality } from "../store/useAudioQuality";
import Spinner from "@/components/custom/Spinner";
import { ACCENT } from "./(tabs)/(search)";
import { useNetworkStatus } from "../hooks/useNetworkStatus";
import PlayerOptionsSheet from "@/components/custom/PlayerOptionsSheet";
import { getLyrics } from "../services/lyrics";
import SmartMarquee from "@/components/custom/SmartMarquee";

const artworkOf = (item: any): string | undefined =>
  typeof item?.artworkUrl === "string" ? item.artworkUrl : undefined;

export type Lyrics = {
  id: number;
  trackName: string;
  artistName: string;
  albumName: string;
  duration: number;
  instrumental: boolean;
  plainLyrics: string | null;
  syncedLyrics: string | null;
};

type SyncedLyricLine = {
  time: number;
  text: string;
};

const parseSyncedLyrics = (rawLyrics: string): SyncedLyricLine[] => {
  return rawLyrics
    .split("\n")
    .flatMap((line) => {
      const timestamps = [
        ...line.matchAll(/\[(\d{2}):(\d{2})(?:[.:](\d{2,3}))?\]/g),
      ];
      const text = line
        .replace(/\[(\d{2}):(\d{2})(?:[.:](\d{2,3}))?\]/g, "")
        .trim();

      if (!timestamps.length) return [];

      return timestamps.map((match) => {
        const minutes = Number(match[1]);
        const seconds = Number(match[2]);
        const fraction = match[3] ?? "0";

        return {
          time: minutes * 60 + seconds + Number(`0.${fraction}`),
          text,
        };
      });
    })
    .sort((a, b) => a.time - b.time);
};

const PlayerModal = () => {
  const LYRIC_ITEM_H = 40;

  const [plainOpen, setPlainOpen] = useState(true);
  const [atTop, setAtTop] = useState(true);
  const [lyrics, setLyrics] = useState<Lyrics | null>(null);
  const [lyricsLoading, setLyricsLoading] = useState(false);
  const [activeLyricIndex, setActiveLyricIndex] = useState(0);
  const syncedLyricsListRef = useRef<FlatList<SyncedLyricLine>>(null);
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const { position, duration } = useProgress(0.5);
  const { quality } = useAudioQuality();
  const [lyricMode, setLyricMode] = useState<"synced" | "plain">("synced");

  const lyricScrollRef = useRef<ScrollView>(null);
  const lyricYs = useRef<number[]>([]);
  const lyricHs = useRef<number[]>([]);
  const LYRIC_VIEW_H = 280;

  useEffect(() => {
    const y = lyricYs.current[activeLyricIndex];
    if (y === undefined) return;
    const h = lyricHs.current[activeLyricIndex] ?? 0;
    //@ts-ignore
    lyricScrollRef.current?.scrollTo({
      y: Math.max(0, y + h / 2 - LYRIC_VIEW_H / 2),
      animated: true,
    });
  }, [activeLyricIndex, plainOpen]);

  const {
    activeItem,
    currentSong,
    activeIndex,
    playing,
    queue,
    repeat,
    togglePlayPause,
    next,
    previous,
    seekTo,
    toggleShuffle,
    cycleRepeat,
    shuffle,
  } = usePlayer();

  useEffect(() => {
    if (!currentSong) {
      setLyrics(null);
      setLyricsLoading(false);
      setActiveLyricIndex(0);
      return;
    }

    let cancelled = false;

    const fetchLyrics = async () => {
      try {
        setLyricsLoading(true);
        setLyrics(null);
        setActiveLyricIndex(0);

        const result = await getLyrics({
          trackName: currentSong.name,
          artistName: currentSong.artists?.primary?.[0]?.name,
          albumName: currentSong.album?.name,
          duration: currentSong.duration,
        });

        if (!cancelled) {
          setLyrics(result);
        }
      } catch (error) {
        console.log("Lyrics fetch failed:", error);
        if (!cancelled) setLyrics(null);
      } finally {
        if (!cancelled) setLyricsLoading(false);
      }
    };

    fetchLyrics();

    return () => {
      cancelled = true;
    };
  }, [currentSong?.id]);

  const plainLyrics = lyrics?.plainLyrics;
  const syncedLyrics = lyrics?.syncedLyrics;

  const syncedLyricsList = useMemo(
    () => (syncedLyrics ? parseSyncedLyrics(syncedLyrics) : []),
    [syncedLyrics],
  );
  const showSynced = lyricMode === "synced" && syncedLyricsList.length > 0;

  useEffect(() => {
    if (!syncedLyricsList.length) {
      setActiveLyricIndex(0);
      return;
    }

    let currentIndex = 0;

    for (let index = 0; index < syncedLyricsList.length; index += 1) {
      if (syncedLyricsList[index].time <= position) {
        currentIndex = index;
      } else {
        break;
      }
    }

    setActiveLyricIndex(currentIndex);
  }, [position, syncedLyrics]);

  useEffect(() => {
    if (!syncedLyricsList.length) return;

    syncedLyricsListRef.current?.scrollToIndex({
      index: activeLyricIndex,
      animated: true,
      viewPosition: 0.5,
    });
  }, [activeLyricIndex, syncedLyrics]);

  const { isInLibrary, addSong, removeSong } = useLibrary();

  const wraps = queue.length > 1 && (shuffle || repeat === RepeatMode.All);
  const hasNext = wraps || activeIndex + 1 < queue.length;
  const hasPrevious = wraps || activeIndex > 0;

  const isSongInLibrary = isInLibrary("song", currentSong?.id);

  const toggleLiked = () => {
    if (!currentSong) return;

    if (isSongInLibrary) {
      removeSong(currentSong.id);
    } else {
      addSong(currentSong);
    }
  };

  useEffect(() => {
    if (!syncedLyricsList.length) return;
    syncedLyricsListRef.current?.scrollToOffset({
      offset: activeLyricIndex * LYRIC_ITEM_H,
      animated: true,
    });
  }, [activeLyricIndex, syncedLyrics]);

  useEffect(() => {
    lyricYs.current = [];
    lyricHs.current = [];
  }, [syncedLyrics]);

  const {
    downloadSong,
    removeDownload,
    isDownloaded,
    isDownloading,
    getDownloadedQuality,
  } = useDownload();

  const { isOffline } = useNetworkStatus();

  const translateY = useSharedValue(0);

  const close = () => router.back();
  const panGesture = Gesture.Pan()
    .enabled(atTop)
    .activeOffsetY(15)
    .failOffsetX([-25, 25])
    .onUpdate((e) => {
      translateY.value = Math.max(0, e.translationY);
    })
    .onEnd((e) => {
      if (e.translationY > 120 || e.velocityY > 900) {
        translateY.value = withTiming(height, { duration: 220 }, (finished) => {
          if (finished) runOnJS(close)();
        });
      } else {
        translateY.value = withTiming(0, { duration: 200 });
      }
    });

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.value }],
  }));

  const artwork = artworkOf(activeItem);
  const artSize = Math.min(width - 48, height * 0.4);

  const downloaded = isDownloaded(currentSong?.id);
  const downloading = isDownloading(currentSong?.id);

  const downloadedQuality = downloaded
    ? getDownloadedQuality(currentSong?.id)
    : undefined;

  const toggleDownload = () => {
    if (!currentSong) return;
    if (downloaded) removeDownload(currentSong.id);
    else downloadSong(currentSong);
  };

  if (!activeItem) {
    return (
      <GestureHandlerRootView style={{ flex: 1 }}>
        <View
          className="flex-1 bg-background items-center justify-center gap-4 px-8"
          style={{ paddingTop: insets.top, paddingBottom: insets.bottom }}
        >
          <ListMusic size={48} color="gray" />
          <Text className="text-xl text-white font-bold">
            Nothing is playing
          </Text>
          <Text className="text-muted-foreground text-center">
            Pick a song and it will show up here.
          </Text>
          <Button onPress={close}>Close</Button>
        </View>
      </GestureHandlerRootView>
    );
  }

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <GestureDetector gesture={panGesture}>
        <Animated.ScrollView
          bounces={false}
          overScrollMode="auto"
          onScroll={(e) => setAtTop(e.nativeEvent.contentOffset.y <= 0)}
          scrollEventThrottle={16}
          showsVerticalScrollIndicator={false}
          style={[{ flex: 1, backgroundColor: "#000" }, animatedStyle]}
        >
          {artwork ? (
            <Image
              source={{ uri: artwork }}
              blurRadius={70}
              resizeMode="cover"
              style={StyleSheet.absoluteFill}
            />
          ) : null}

          <View
            style={[
              StyleSheet.absoluteFill,
              { backgroundColor: "rgba(0,0,0,0.5)" },
            ]}
          />

          <View
            className="flex-1 px-6"
            style={{
              paddingTop: insets.top + 8,
              paddingBottom: insets.bottom + 16,
            }}
          >
            <View className="flex-row items-center justify-between">
              <Button
                size="icon"
                variant="ghost"
                className="rounded-full"
                onPress={close}
              >
                <ChevronDown size={24} color="white" />
              </Button>
              <View className="flex-1 items-center">
                <Text className="text-white/70 text-xs font-normal">
                  Playing from album
                </Text>
                <Text
                  onPress={() =>
                    router.push({
                      pathname: "/(tabs)/(home)/album/[albumId]",
                      params: { albumId: currentSong?.album?.id },
                    })
                  }
                  className="text-white font-semibold text-sm"
                  numberOfLines={1}
                >
                  {currentSong?.album?.name ?? activeItem.title}
                </Text>
              </View>
              <PlayerOptionsSheet song={currentSong} />
            </View>

            <View className="py-3 items-center justify-center">
              <Image
                source={{ uri: artwork }}
                resizeMode="cover"
                style={{
                  width: artSize,
                  height: artSize,
                  borderRadius: 10,
                  backgroundColor: "#27272a",
                }}
              />
            </View>

            <View className="gap-3">
              <View className="flex-row items-center justify-between gap-3">
                <View className="flex-1 min-w-0">
                  <Text
                    className="text-white text-xl font-semibold"
                    numberOfLines={1}
                  >
                    {activeItem.title}
                  </Text>

                  {/* <SmartMarquee
                    text={activeItem?.title}
                    style={{ color: "white", fontSize: 20, fontWeight: "bold" }}
                  /> */}
                  <Text
                    className="text-white/70 font-normal text-base"
                    numberOfLines={1}
                  >
                    {activeItem.artist}
                  </Text>
                  {/* <SmartMarquee
                    text={activeItem.artist}
                    style={{ color: "rgba(255, 255, 255, 0.7)", fontSize: 16 }}
                  /> */}
                </View>
                {!isOffline && (
                  <Button
                    size="sm"
                    variant="ghost"
                    className="rounded-full"
                    onPress={toggleLiked}
                  >
                    <MaterialCommunityIcons
                      name={
                        isSongInLibrary ? "check-circle" : "plus-circle-outline"
                      }
                      size={30}
                      color={isSongInLibrary ? ACCENT : "white"}
                    />
                  </Button>
                )}
              </View>

              <View className="-mx-3 mt-2">
                <Slider
                  style={{
                    width: "100%",
                    height: 10,
                  }}
                  minimumValue={0}
                  maximumValue={duration}
                  value={position}
                  onSlidingComplete={(value) => seekTo(value)}
                  minimumTrackTintColor="#fff"
                  maximumTrackTintColor="#ffffff80"
                  thumbTintColor="#fff"
                />

                <View className="flex-row items-center justify-between mt-2 px-4">
                  <Text className="text-white text-xs">
                    {formatDuration(position)}
                  </Text>
                  <Text className="text-white text-xs">
                    {formatDuration(duration)}
                  </Text>
                </View>
              </View>

              <View className="flex-row items-center justify-between">
                <Button
                  size="sm"
                  variant="ghost"
                  className="rounded-full"
                  onPress={toggleShuffle}
                >
                  <MaterialCommunityIcons
                    name="shuffle"
                    size={24}
                    color={shuffle ? ACCENT : "white"}
                  />
                </Button>

                <Button
                  size="sm"
                  variant="ghost"
                  className="rounded-full"
                  onPress={previous}
                  disabled={!hasPrevious}
                >
                  <MaterialCommunityIcons
                    name="skip-previous"
                    size={40}
                    color="white"
                  />
                </Button>

                <Button
                  variant="ghost"
                  className="rounded-full p-0"
                  onPress={togglePlayPause}
                >
                  <MaterialCommunityIcons
                    name={playing ? "pause-circle" : "play-circle"}
                    color="white"
                    size={70}
                  />
                </Button>

                <Button
                  size="sm"
                  variant="ghost"
                  className="rounded-full"
                  onPress={next}
                  disabled={!hasNext}
                >
                  <MaterialCommunityIcons
                    name="skip-next"
                    size={40}
                    color="white"
                  />
                </Button>

                <Button
                  size="sm"
                  variant="ghost"
                  className="rounded-full"
                  onPress={cycleRepeat}
                >
                  {repeat === RepeatMode.One ? (
                    <MaterialCommunityIcons
                      name="repeat-once"
                      size={24}
                      color={ACCENT}
                    />
                  ) : (
                    <MaterialCommunityIcons
                      name="repeat"
                      size={24}
                      color={repeat === RepeatMode.All ? ACCENT : "white"}
                    />
                  )}
                </Button>
              </View>

              <View className="flex-row items-center justify-between">
                <Tooltip label="Copy link">
                  <Tooltip.Trigger>
                    <Button
                      size="sm"
                      variant="ghost"
                      className="rounded-full"
                      disabled={downloading || !currentSong}
                      onPress={toggleDownload}
                    >
                      {downloading ? (
                        <Spinner size={24} />
                      ) : downloaded ? (
                        <MaterialCommunityIcons
                          name="download-off"
                          size={24}
                          color="white"
                        />
                      ) : (
                        <MaterialCommunityIcons
                          name="download"
                          size={24}
                          color="white"
                        />
                      )}
                    </Button>
                  </Tooltip.Trigger>

                  <Tooltip.Content>
                    <Tooltip.Arrow />
                    {downloaded ? "Remove Downloaded" : "Download Song"}
                  </Tooltip.Content>
                </Tooltip>
                <Text className="text-center text-white/60 text-xs font-normal">
                  MP3 &bull; {downloadedQuality ?? quality}
                </Text>

                <QueueSheet />
              </View>

              {(syncedLyricsList.length > 0 || plainLyrics) && (
                <Animated.View
                  layout={LinearTransition.duration(200)}
                  entering={FadeIn.duration(300)}
                  exiting={FadeOut.duration(300)}
                  className="w-full rounded-xl bg-white/10 overflow-hidden"
                >
                  <Pressable
                    onPress={() => setPlainOpen((o) => !o)}
                    className="flex-row items-center justify-between px-4 py-3"
                  >
                    <Text className="text-white font-semibold">Lyrics</Text>

                    {plainOpen ? (
                      <ChevronUp size={20} color="white" />
                    ) : (
                      <ChevronDown size={20} color="white" />
                    )}
                  </Pressable>

                  {plainOpen &&
                    (lyricsLoading ? (
                      <View className="items-center justify-center py-6">
                        <Spinner size={22} />
                      </View>
                    ) : showSynced ? (
                      <ScrollView
                        ref={lyricScrollRef as any}
                        style={{ height: LYRIC_VIEW_H }}
                        nestedScrollEnabled
                        showsVerticalScrollIndicator={false}
                        contentContainerStyle={{
                          paddingTop: 8,
                          paddingBottom: LYRIC_VIEW_H / 2,
                          paddingHorizontal: 16,
                        }}
                      >
                        {syncedLyricsList.map((item, index) => {
                          const distance = Math.abs(index - activeLyricIndex);
                          const isActive = index === activeLyricIndex;

                          return (
                            <View
                              key={`${item.time}-${index}`}
                              onLayout={(e) => {
                                lyricYs.current[index] = e.nativeEvent.layout.y;
                                lyricHs.current[index] =
                                  e.nativeEvent.layout.height;
                              }}
                              style={{
                                paddingVertical: 6,
                                opacity: isActive
                                  ? 1
                                  : distance === 1
                                    ? 0.6
                                    : 0.4,
                              }}
                            >
                              <Text
                                className={`text-center ${
                                  isActive
                                    ? "text-white text-lg font-semibold"
                                    : "text-white/60 text-base font-normal"
                                }`}
                              >
                                {item.text || "♪"}
                              </Text>
                            </View>
                          );
                        })}
                      </ScrollView>
                    ) : (
                      <ScrollView
                        style={{ maxHeight: LYRIC_VIEW_H }}
                        nestedScrollEnabled
                        showsVerticalScrollIndicator={false}
                        contentContainerStyle={{
                          paddingHorizontal: 16,
                          paddingBottom: 16,
                        }}
                      >
                        <Text className="text-white/90 text-base leading-7 font-normal">
                          {plainLyrics}
                        </Text>
                      </ScrollView>
                    ))}

                  {syncedLyricsList.length > 0 && plainLyrics && plainOpen && (
                    <View className="flex-row bg-white/4 items-center justify-center p-1.5">
                      {(["synced", "plain"] as const).map((mode) => (
                        <Pressable
                          key={mode}
                          onPress={() => setLyricMode(mode)}
                          className={`px-3 py-1 rounded-full  ${
                            lyricMode === mode ? "bg-secondary" : ""
                          }`}
                        >
                          <Text
                            className={`text-xs font-semibold  ${
                              lyricMode === mode ? "text-white" : "text-white"
                            }`}
                          >
                            {mode === "synced" ? "Synced" : "Plain"}
                          </Text>
                        </Pressable>
                      ))}
                    </View>
                  )}
                </Animated.View>
              )}

              <Separator />
              {activeIndex + 1 < queue?.length ? (
                <View className="w-full items-start justify-start gap-2">
                  <Text className="text-white/70 text-xs uppercase font-medium w-full">
                    up next
                  </Text>
                  {queue?.length > 0 && (
                    <Item variant="default" className="p-0">
                      <Item.Media
                        variant="image"
                        className="size-12 rounded-sm"
                      >
                        <Image
                          source={{
                            uri: queue[activeIndex + 1]?.artworkUrl
                              ? String(queue[activeIndex + 1].artworkUrl)
                              : undefined,
                          }}
                          style={{
                            width: "100%",
                            height: "100%",
                            resizeMode: "contain",
                          }}
                        />
                      </Item.Media>
                      <Item.Content>
                        <Item.Title className="font-normal" numberOfLines={1}>
                          {queue[activeIndex + 1]?.title}
                        </Item.Title>
                        <Item.Description
                          numberOfLines={1}
                          className="text-sm text-white/60"
                        >
                          {queue[activeIndex + 1]?.artist}
                        </Item.Description>
                      </Item.Content>
                    </Item>
                  )}
                </View>
              ) : (
                <View className="w-full px-2 items-start justify-start gap-1">
                  <Text className="text-white text-sm uppercase tracking-wider w-full">
                    up next
                  </Text>
                  <Text className="text-white/70 text-sm text-center py-4 w-full">
                    Upcoming song will be shown here
                  </Text>
                </View>
              )}
            </View>
          </View>
        </Animated.ScrollView>
      </GestureDetector>
    </GestureHandlerRootView>
  );
};

export default PlayerModal;
