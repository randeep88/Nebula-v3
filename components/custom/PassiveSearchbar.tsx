import { Pressable, View } from "react-native";
import { InputGroup, SearchIcon } from "panelui-native";
import { ArrowLeft, X } from "lucide-react-native";

type SearchbarProps = {
  value: string;
  onChange: (text: string) => void;
  onSubmit?: () => void;
  onFocus?: () => void;
  onBlur?: () => void;
  onBack?: () => void;
  isFocused?: boolean;
  history?: any;
  autoFocus?: any;
};

const PassiveSearchbar = ({ onChange, value }: SearchbarProps) => {
  return (
    <View>
      <InputGroup>
        <InputGroup.Prefix>
          <SearchIcon size={16} color="#444" />
        </InputGroup.Prefix>

        <InputGroup.Input
          value={value}
          onChangeText={onChange}
          className="bg-white text-black font-medium"
          placeholder="What do you want to listen to?"
          placeholderTextColor="#444"
          autoCapitalize="none"
          autoCorrect={false}
          returnKeyType="search"
        />
      </InputGroup>
    </View>
  );
};

export default PassiveSearchbar;
