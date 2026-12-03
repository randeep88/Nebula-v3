import { Pressable, TextInput, View } from "react-native";
import { Button, InputGroup } from "panelui-native";
import { ArrowLeft, X } from "lucide-react-native";

type SearchbarProps = {
  value: string;
  onChange: (text: string) => void;
  onSubmit?: () => void;
  onFocus?: () => void;
  onBlur?: () => void;
  onBack?: () => void;
  isFocused?: boolean;
};

const Searchbar = ({
  value,
  onChange,
  onSubmit,
  onFocus,
  onBlur,
  onBack,
}: SearchbarProps) => {
  const showClear = value.length > 0;

  return (
    <View className="flex-row items-center gap-2 w-full">
      <View className="w-7 items-center justify-center">
        <Button
          variant="ghost"
          size="xs"
          className="p-0 rounded-full"
          onPress={onBack}
          hitSlop={10}
        >
          <ArrowLeft size={23} color="#fff" />
        </Button>
      </View>
      <View className="flex-1 min-w-0">
        <InputGroup className="w-full">
          <TextInput
            autoFocus
            className="text-white font-medium rounded-full px-4 bg-secondary py-2"
            placeholder="What do you want to listen to?"
            placeholderTextColor="#999"
            autoCapitalize="none"
            autoCorrect={false}
            returnKeyType="search"
            onSubmitEditing={onSubmit}
            onFocus={onFocus}
            onBlur={onBlur}
            value={value}
            onChangeText={onChange}
          />

          {showClear && (
            <InputGroup.Suffix>
              <Pressable onPress={() => onChange("")} hitSlop={10}>
                <X size={18} color="#999" />
              </Pressable>
            </InputGroup.Suffix>
          )}
        </InputGroup>
      </View>
    </View>
  );
};

export default Searchbar;
