
import { Chip } from "panelui-native";
import {
  Disc3,
  EighthNotes,
  ListMusic,
  MicVocal,
} from "lucide-react-native";

const TRENDING_CONFIG = {
  song: {
    icon: EighthNotes,
    color: "#22A06B",
  },
  artist: {
    icon: MicVocal,
    color: "#E6B422",
  },
  album: {
    icon: Disc3,
    color: "#3B82F6",
  },
  playlist: {
    icon: ListMusic,
    color: "#EC4899",
  },
} as const;

type TrendingType = keyof typeof TRENDING_CONFIG;

interface TrendingSearchCardProps {
  item: {
    title: string;
    type: TrendingType;
  };
  setSearchQuery: (query: string) => void;
}

const TrendingSearchCard = ({
  item,
  setSearchQuery,
}: TrendingSearchCardProps) => {
  const config = TRENDING_CONFIG[item.type];
  const Icon = config.icon;

  return (
    <Chip
      className="flex-row items-center gap-1.5 text-center text-white"
      onPress={() => setSearchQuery(item.title)}
    >
      <Icon size={15} color={config.color} />
      {item.title}
    </Chip>
  );
};

export default TrendingSearchCard;
