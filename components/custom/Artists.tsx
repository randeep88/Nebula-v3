import { Image } from "react-native";
import { useRouter } from "expo-router";
import { Item } from "panelui-native";
import { SafeImage } from "./SafeImage";

const Artists = ({ item }: { item: any }) => {
  const router = useRouter();
  return (
    <Item
      onPress={() => {}}
      orientation="vertical"
      variant="default"
      className="items-center p-0 w-34"
    >
      <Item.Media
        variant="image"
        className="w-33 h-33 aspect-square rounded-full overflow-hidden"
      >
        <SafeImage
          name="Artists"
          uri={item?.image}
          style={{ width: "100%", height: "100%" }}
          resizeMode="cover"
        />
      </Item.Media>

      <Item.Content className="w-full pb-2">
        <Item.Title className="text-sm leading-3" numberOfLines={1}>
          {item?.name}
        </Item.Title>
        <Item.Description className="text-sm" numberOfLines={1}>
          Artist
        </Item.Description>
      </Item.Content>
    </Item>
  );
};

export default Artists;
