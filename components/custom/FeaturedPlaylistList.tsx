import { FlatList, useWindowDimensions, View } from "react-native";
import { Button, Loader, ScrollFade, Text } from "panelui-native";
import Animated, {
  FadeInDown,
  FadeOut,
  LinearTransition,
} from "react-native-reanimated";

import MediaCard from "./MediaCard";
import { useRecentStore } from "@/src/store/useRecentStore";
import { getMediaRoute } from "@/src/utils/toRecentItem";
import { useRouter } from "expo-router";
import { useFeaturedPlaylists } from "@/src/hooks/useHomeFeeds.ts";

type Props = {
  title?: string;
};

const FeaturedPlaylistList = ({ title }: Props) => {
  const { width } = useWindowDimensions();
  const cardWidth = Math.max(110, width * 0.1);

  const featuredQuery = useFeaturedPlaylists();
  const featuredPlaylists = featuredQuery.data ?? [];

  const { addRecent } = useRecentStore();
  const router = useRouter();

  const handlePress = (item: any) => {
    addRecent(item);
    router.push(getMediaRoute(item.type, item.id, "home") as any);
  };

  if (featuredQuery.isPending || featuredPlaylists.length === 0) return null;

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
          data={featuredPlaylists.slice(0, 10)}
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
                type={item.type}
                onPress={() => handlePress(item)}
              />
            </Animated.View>
          )}
           //@ts-ignore
          ListFooterComponent={
            featuredPlaylists.length > 10 ? (
              <Button
                size="sm"
                variant="secondary"
                onPress={() =>
                  router.push(`/see-all/featured-playlists` as any)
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

export default FeaturedPlaylistList;
