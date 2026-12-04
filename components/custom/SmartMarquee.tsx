import { useState } from "react";
import {
  ScrollView,
  StyleProp,
  StyleSheet,
  Text,
  TextStyle,
  View,
} from "react-native";
import { Marquee } from "panelui-native";

type Props = {
  text: string | undefined;
  style?: StyleProp<TextStyle>;
};

const SmartMarquee = ({ text, style }: Props) => {
  const [containerWidth, setContainerWidth] = useState(0);
  const [textWidth, setTextWidth] = useState(0);

  const isOverflowing = containerWidth > 0 && textWidth > containerWidth;

  return (
    <View
      style={{ width: "100%" }}
      onLayout={(e) => setContainerWidth(e.nativeEvent.layout.width)}
    >
      {/* Sirf natural width napne ke liye. Horizontal ScrollView mein text wrap nahi hota. */}
      <ScrollView
        horizontal
        scrollEnabled={false}
        pointerEvents="none"
        style={styles.measure}
      >
        <Text
          style={style}
          className="font-normal"
          onLayout={(e) => setTextWidth(e.nativeEvent.layout.width)}
        >
          {text}
        </Text>
      </ScrollView>

      {isOverflowing ? (
        <Marquee spacing={40} speed={60} showPauseControl={false}>
          <Text className="font-normal" style={style}>
            {text}
          </Text>
        </Marquee>
      ) : (
        <Text
          className="font-normal"
          numberOfLines={1}
          ellipsizeMode="tail"
          style={style}
        >
          {text}
        </Text>
      )}
    </View>
  );
};

export default SmartMarquee;

const styles = StyleSheet.create({
  measure: {
    position: "absolute",
    opacity: 0,
    width: "100%",
  },
});
