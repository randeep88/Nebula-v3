import { getImageUrl } from "@/src/utils/imageUtils";
import { Image, ImageProps } from "react-native";

type Props = Omit<ImageProps, "source"> & { uri?: unknown; name?: string };

export const SafeImage = ({ uri, name, ...rest }: Props) => {
  // if (__DEV__ && Array.isArray(uri)) {
  //   console.warn(`[SafeImage] array uri received${name ? ` in ${name}` : ""}`, uri);
  // }
  const url = getImageUrl(uri);
  return <Image {...rest} source={url ? { uri: url } : undefined} />;
};