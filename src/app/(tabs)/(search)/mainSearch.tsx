import { useEffect, useMemo, useRef, useState } from "react";
import { FlatList, Keyboard, useWindowDimensions, View } from "react-native";
import { Chip, Loader, Separator, Text } from "panelui-native";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import Searchbar from "@/components/custom/Searchbar";
import useLastPlayedSong from "@/src/hooks/useLastPlayedSong";
import { useDebounce } from "@/src/hooks/useDebounce";
import { useSearchResults } from "@/src/hooks/useSearchResults";
import All from "@/components/custom/All";
import Songs from "@/components/custom/Songs";
import MediaCard from "@/components/custom/MediaCard";
import SearchSuggestions, {
  Suggestion,
  buildSuggestions,
} from "@/components/custom/SearchSuggestions";
import { usePlayerStore } from "@/src/store/usePlayerStore";
import { usePlayer } from "@/src/hooks/usePlayer";
import { useNetworkStatus } from "@/src/hooks/useNetworkStatus";
import OfflineState from "@/components/custom/OfflineState";
import { Empty } from "@/components/custom/EmptyView";
import { useSearchHistory } from "@/src/hooks/useSearchHistory";
import SearchHistory from "@/components/custom/SearchHistory";
import { useRecentStore } from "@/src/store/useRecentStore";
import { getMediaRoute, toRecentItem } from "@/src/utils/toRecentItem";
import { getSongId, toSongRecent } from "@/src/utils/songUtils";
import { useSearchStore } from "@/src/store/useSearchStore";
export let ACCENT = "#007BFD";

const tabs = [
  { label: "All", value: "all" },
  { label: "Songs", value: "songs" },
  { label: "Artists", value: "artists" },
  { label: "Albums", value: "albums" },
  { label: "Playlists", value: "playlists" },
];

const typeByTab = {
  albums: "album",
  artists: "artist",
  playlists: "playlist",
} as any;

const GENERIC_WORDS = new Set([
  "song",
  "songs",
  "hit",
  "hits",
  "music",
  "best",
  "top",
  "new",
  "latest",
  "playlist",
  "playlists",
  "album",
  "albums",
]);

const RESULT_KEYS = ["songs", "albums", "artists", "playlists"];

const toArray = (value: any) =>
  Array.isArray(value) ? value : value ? [value] : [];

const hasAnyResults = (data: any) =>
  !!data && RESULT_KEYS.some((key) => toArray(data?.[key]).length > 0);

const simplifyQuery = (query: string) =>
  query
    .split(/\s+/)
    .filter((word) => !GENERIC_WORDS.has(word.toLowerCase()))
    .join(" ")
    .trim();

function SearchContent() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { width: screenWidth } = useWindowDimensions();
  const gap = 12;
  const itemWidth = (screenWidth - 32 - gap) / 2;
  const addRecent = useRecentStore((s) => s.addRecent);

  const history = useSearchStore((s) => s.history);
  const addToHistory = useSearchStore((s) => s.addToHistory);
  const removeFromHistory = useSearchStore((s) => s.removeFromHistory);
  const clearHistory = useSearchStore((s) => s.clearHistory);
  const { updateLastPlayedSong } = useLastPlayedSong();
  const { playSong } = usePlayer();

  const searchQuery = usePlayerStore((state) => state.searchQuery);
  const setSearchQuery = usePlayerStore((state) => state.setSearchQuery);

  const [isFocused, setIsFocused] = useState(false);
  const [activeTab, setActiveTab] = useState("all");
  const [inputValue, setInputValue] = useState(searchQuery);

  const trimmed = inputValue.trim();

  const historyMatches = trimmed
    ? history.filter((item) =>
        item.toLowerCase().includes(trimmed.toLowerCase()),
      )
    : [];

  const debouncedInput = useDebounce(trimmed, 300);
  const suggestionsOpen = trimmed.length > 0 && trimmed !== searchQuery;
  const suggestionQuery = suggestionsOpen ? debouncedInput : "";

  const { data: suggestionData, isFetching: suggestionsFetching } =
    useSearchResults(suggestionQuery);

  const builtSuggestions = useMemo(
    () => (suggestionData ? buildSuggestions(suggestionData) : null),
    [suggestionData],
  );

  const lastSuggestions = useRef<Suggestion[]>([]);
  if (builtSuggestions) lastSuggestions.current = builtSuggestions;

  useEffect(() => {
    setInputValue(searchQuery);
  }, [searchQuery]);

  useEffect(() => {
    if (!trimmed && searchQuery) setSearchQuery("");
  }, [trimmed]);

  const commitSearch = (value: string) => {
    const query = value.trim();
    if (!query) return;

    addToHistory(query);
    setInputValue(query);
    setSearchQuery(query);
    setActiveTab("all");
    Keyboard.dismiss();
  };

  const { data, isPending, isFetching } = useSearchResults(searchQuery);
  const primaryHasResults = hasAnyResults(data);
  const simplified = simplifyQuery(searchQuery);

  const fallbackQuery =
    searchQuery &&
    !isPending &&
    !isFetching &&
    !primaryHasResults &&
    simplified &&
    simplified.toLowerCase() !== searchQuery.toLowerCase()
      ? simplified
      : "";

  const { data: fallbackData, isFetching: fallbackFetching } =
    useSearchResults(fallbackQuery);

  const fallbackHasResults = !!fallbackQuery && hasAnyResults(fallbackData);
  const showingFallback =
    !!searchQuery && !primaryHasResults && fallbackHasResults;

  const musicData = !searchQuery
    ? undefined
    : primaryHasResults
      ? data
      : fallbackHasResults
        ? fallbackData
        : undefined;

  const effectiveQuery = showingFallback ? fallbackQuery : searchQuery;

  const songs = toArray(musicData?.songs);
  const albums = toArray(musicData?.albums);
  const artists = toArray(musicData?.artists);
  const similarArtists = toArray(musicData?.artists?.similarArtists);
  const playlists = toArray(musicData?.playlists);

  const activeData =
    activeTab === "songs"
      ? songs
      : activeTab === "albums"
        ? albums
        : activeTab === "artists"
          ? [...artists, ...similarArtists]
          : activeTab === "playlists"
            ? playlists
            : [];

  const handlePlaySong = (song: any) => {
    playSong(song, songs);
    updateLastPlayedSong(getSongId(song));
    addRecent(toSongRecent(song));
  };

  const openMedia = (item: any, type: "album" | "artist" | "playlist") => {
    addRecent(toRecentItem(item, type));
    router.push(getMediaRoute(type, String(item.id), "search") as any);
  };

  let body;

  if (suggestionsOpen) {
    body = (
      <>
        {isFocused && historyMatches.length > 0 && (
          <SearchHistory
            history={historyMatches}
            onSelect={commitSearch}
            onRemove={removeFromHistory}
            onClear={clearHistory}
          />
        )}

        <SearchSuggestions
          input={trimmed}
          suggestions={lastSuggestions.current}
          loading={debouncedInput !== trimmed || suggestionsFetching}
          onSelect={commitSearch}
        />
      </>
    );
  } else if (!searchQuery && history.length > 0) {
    body = (
      <SearchHistory
        history={history}
        title="Recents"
        onSelect={commitSearch}
        onRemove={removeFromHistory}
        onClear={clearHistory}
      />
    );
  } else if (!searchQuery) {
    body = (
      <View className="flex-1 items-center justify-center gap-2 py-60">
        <Text className="text-xl text-white font-bold">Play what you love</Text>
        <Text className="text-muted-foreground text-sm text-center w-[75%]">
          Search for songs, artists, albums or playlists
        </Text>
      </View>
    );
  } else if (!musicData) {
    body =
      isPending || isFetching || fallbackFetching ? (
        <View className="items-center justify-center py-70">
          <Loader variant="bouncing-bars" color="white" />
        </View>
      ) : (
        <View className="flex-1 items-center justify-center gap-2 py-40">
          <Text className="text-white font-semibold">
            No results for “{searchQuery}”
          </Text>
          <Text className="text-muted-foreground text-sm">
            Try a different search
          </Text>
        </View>
      );
  } else if (activeTab === "all") {
    body = (
      <All
        data={musicData}
        query={effectiveQuery}
        handlePlaySong={handlePlaySong}
        openMedia={openMedia}
      />
    );
  } else if (activeTab === "songs") {
    body =
      songs.length === 0 ? (
        <Empty label={activeTab} />
      ) : (
        <View className="px-4 pb-20">
          <FlatList
            scrollEnabled={false}
            data={songs}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            keyExtractor={(item, index) => item.id ?? String(index)}
            initialNumToRender={8}
            maxToRenderPerBatch={5}
            windowSize={5}
            updateCellsBatchingPeriod={50}
            removeClippedSubviews
            renderItem={({ item }) => (
              <Songs item={item} handlePlaySong={handlePlaySong} />
            )}
          />
        </View>
      );
  } else {
    body =
      activeData.length === 0 ? (
        <Empty label={activeTab} />
      ) : (
        <View className="px-4 pb-20">
          <FlatList
            scrollEnabled={false}
            key={activeTab}
            data={activeData}
            numColumns={2}
            columnWrapperStyle={{ gap: 16 }}
            ItemSeparatorComponent={() => <View className="h-4" />}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            keyExtractor={(item, index) => item.id ?? String(index)}
            initialNumToRender={8}
            maxToRenderPerBatch={5}
            windowSize={5}
            updateCellsBatchingPeriod={50}
            removeClippedSubviews
            renderItem={({ item }) => {
              const mediaType = typeByTab[activeTab as keyof typeof typeByTab];

              return (
                <MediaCard
                  width={itemWidth}
                  item={item}
                  type={mediaType}
                  onPress={() => openMedia(item, mediaType)}
                />
              );
            }}
          />
        </View>
      );
  }

  return (
    <View className="flex-1">
      <View
        style={{
          paddingHorizontal: 10,
          paddingTop: insets.top + 5,
          paddingBottom: 12,
        }}
        className="bg-muted/80"
      >
        <Searchbar
          value={inputValue}
          onChange={setInputValue}
          onSubmit={() => commitSearch(inputValue)}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          onBack={() => router.back()}
          isFocused={isFocused}
        />
        {!suggestionsOpen && musicData && (
          <View className="flex-row flex-wrap justify-between pt-3">
            {tabs.map((tab) => (
              <Chip
                key={tab.value}
                variant={tab.value === activeTab ? "primary" : "default"}
                onPress={() => setActiveTab(tab.value)}
              >
                {tab.label}
              </Chip>
            ))}
          </View>
        )}
      </View>

      <FlatList
        style={{ flex: 1 }}
        data={[{ key: "content" }]}
        keyExtractor={(item) => item.key}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          paddingBottom: 120,
          flexGrow: 1,
        }}
        renderItem={() => (
          <View className="flex-1 mt-3">
            {showingFallback && !suggestionsOpen ? (
              <Text size="sm" className="text-muted-foreground mb-2">
                Showing results for “{fallbackQuery}”
              </Text>
            ) : null}

            {body}
          </View>
        )}
      />
    </View>
  );
}

const MainSearch = () => {
  const { isOffline } = useNetworkStatus();
  if (isOffline) return <OfflineState />;
  return <SearchContent />;
};

export default MainSearch;
