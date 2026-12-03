import { Image, DimensionValue, View } from "react-native";
import { Item } from "panelui-native";
import { getImageUrl } from "@/src/utils/imageUtils";

type RecentsCardType = "album" | "artist" | "playlist" | "song";

type RecentsCardProps = {
  type: RecentsCardType;
  title: string;
  subtitle?: string;
  image?: string;
  width?: DimensionValue;
  isPlaying?: boolean;
  onPress?: () => void;
};

const config: Record<RecentsCardType, { imageClass: string; label: string }> = {
  song: { imageClass: "rounded-md", label: "" },
  album: { imageClass: "rounded-md", label: "Album" },
  artist: { imageClass: "rounded-full", label: "Artist" },
  playlist: { imageClass: "rounded-md", label: "Playlist" },
};

const RecentsCard = ({
  type,
  title,
  subtitle,
  image,
  width = "100%",
  isPlaying = false,
  onPress,
}: RecentsCardProps) => {
  const { imageClass, label } = config[type] ?? config.song;
  const showPlaying = type === "song" && isPlaying;

  const description =
    type === "song"
      ? (subtitle ?? "")
      : [label, subtitle].filter(Boolean).join(" • ");

  return (
    <Item
      onPress={onPress}
      orientation="vertical"
      variant="default"
      className="items-start p-0 gap-0 border-0 bg-transparent"
      style={{ width }}
    >
      <Item.Media
        variant="image"
        className={`overflow-hidden ${imageClass}`}
        style={{ width: "100%", height: undefined, aspectRatio: 1 }}
      >
        <Image
          source={{ uri: getImageUrl(image) }}
          style={{ width: "100%", height: "100%", backgroundColor: "#222" }}
          resizeMode="cover"
        />
      </Item.Media>

      <Item.Content className="w-full min-w-0 px-0 pt-2 pb-0 items-start">
        <View className="flex-row items-center gap-1 w-full">
          {showPlaying && (
            <Image
              source={require("../../assets/images/gif1.gif")}
              style={{ width: 12, height: 12 }}
              resizeMode="contain"
            />
          )}
          <Item.Title
            className={`text-sm font-normal flex-1 text-left ${
              showPlaying ? "text-primary" : ""
            }`}
            numberOfLines={1}
          >
            {title}
          </Item.Title>
        </View>
        <Item.Description
          className="text-xs w-full text-left"
          numberOfLines={1}
        >
          {description}
        </Item.Description>
      </Item.Content>
    </Item>
  );
};

export default RecentsCard;
