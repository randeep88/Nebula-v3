import { FlatList, useWindowDimensions, View } from "react-native";
import { Button, ScrollFade, Text } from "panelui-native";
import { RecentItem, useRecentStore } from "@/src/store/useRecentStore";
import RecentsCard from "./RecentsCard";
import Animated, {
  FadeInDown,
  FadeOut,
  LinearTransition,
} from "react-native-reanimated";

type Props = {
  title?: string;
  onPress: (item: RecentItem) => void;
};

const RecentsList = ({ title = "Recently  Played", onPress }: Props) => {
  const { width } = useWindowDimensions();
  const cardWidth = Math.max(110, width * 0.1);
  const recents = useRecentStore((s) => s.recents);
  const clearRecents = useRecentStore((s) => s.clearRecents);

  if (recents?.length === 0) return null;

  return (
    <View className="gap-2">
      <View className="flex-row items-center justify-between px-4">
        <Text className="text-white font-bold text-lg tracking-tight">
          {title}
        </Text>
        <Button
          size="xs"
          variant="secondary"
          className="rounded-full"
          onPress={clearRecents}
        >
          Clear All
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
          data={recents}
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
              <RecentsCard
                width={cardWidth}
                type={item.type}
                title={item.title ?? item.name ?? ""}
                subtitle={item.subtitle}
                image={item.image}
                onPress={() => onPress(item)}
              />
            </Animated.View>
          )}
        />
      </ScrollFade>
    </View>
  );
};

export default RecentsList;
