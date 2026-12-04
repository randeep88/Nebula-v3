import { Image } from "react-native";
import { Button, Item } from "panelui-native";
import MaterialCommunityIcons from "@expo/vector-icons/MaterialCommunityIcons";
import { useLibrary } from "@/src/hooks/useLibrary";
import { ACCENT } from "@/src/app/(tabs)/(search)";
import { capitalizeFirstLetter } from "@/src/utils/capitalizeFirstLetter";

type Props = {
  onPress: () => void;
  uri?: string;
  localImage?: any;
  name: string;
  type: string;
  item: any;
  extra?: string;
};

const SeeAllItem = ({
  item,
  onPress,
  uri,
  name,
  type,
  localImage,
  extra,
}: Props) => {
  const isArtist = type.toLowerCase() === "artist";
  const isSong = type.toLowerCase() === "song";
  const { addSong, removeSong, isInLibrary } = useLibrary();
  const isSongInLibrary = isInLibrary("song", item.id);
  const toggleLiked = () => {
    if (isSongInLibrary) {
      removeSong(item.id);
    } else {
      addSong(item);
    }
  };

  return (
    <Item className="px-0 py-2" onPress={onPress}>
      <Item.Media
        variant="image"
        className={`${isArtist ? "rounded-full" : "rounded-sm"} p-0 size-14`}
      >
        <Image
          source={localImage ? localImage : uri ? { uri } : undefined}
          style={{
            width: "100%",
            height: "100%",
            aspectRatio: 1,
            borderRadius: isArtist ? 999 : 4,
            backgroundColor: "#27272a",
          }}
        />
      </Item.Media>

      <Item.Content>
        <Item.Title numberOfLines={1} className="text-white font-normal">
          {name || "Unknown"}
        </Item.Title>

        <Item.Description className="text-sm font-normal" numberOfLines={1}>
          {isSong ? (
            extra || "Unknown artist"
          ) : (
            <>
              {capitalizeFirstLetter(item.language)} &bull;{" "}
              {capitalizeFirstLetter(type)}
            </>
          )}
        </Item.Description>
      </Item.Content>
      {type === "song" && (
        <Item.Actions className="gap-0">
          <Button size="sm" variant="ghost" onPress={toggleLiked}>
            <MaterialCommunityIcons
              name={isSongInLibrary ? "check-circle" : "plus-circle-outline"}
              color={isSongInLibrary ? ACCENT : "gray"}
              size={22}
            />
          </Button>
        </Item.Actions>
      )}
    </Item>
  );
};

export default SeeAllItem;
