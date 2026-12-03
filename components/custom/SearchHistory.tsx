import { Pressable, View } from "react-native";
import { Clock, ClockFading, X } from "lucide-react-native";
import { Text } from "panelui-native";

type Props = {
  history: string[];
  title?: string;
  onSelect: (query: string) => void;
  onRemove: (query: string) => void;
  onClear: () => void;
};

const SearchHistory = ({
  history,
  title,
  onSelect,
  onRemove,
  onClear,
}: Props) => (
  <View className="px-4">
    {title && (
      <View className="flex-row items-center justify-between">
        <Text size="xl" weight="semibold">
          {title}
        </Text>
        <Pressable onPress={onClear} hitSlop={8}>
          <Text size="sm" className="text-muted-foreground">
            Clear all
          </Text>
        </Pressable>
      </View>
    )}

    {history.map((item) => (
      <View key={item} className="flex-row items-center py-2">
        <Pressable
          onPress={() => onSelect(item)}
          className="flex-1 flex-row items-center gap-3"
        >
          <ClockFading size={18} color="gray" />
          <Text numberOfLines={1} className="flex-1">
            {item}
          </Text>
        </Pressable>

        <Pressable onPress={() => onRemove(item)} hitSlop={8} className="p-2">
          <X size={18} color="gray" />
        </Pressable>
      </View>
    ))}
  </View>
);

export default SearchHistory;
