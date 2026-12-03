import { useQuery } from "@tanstack/react-query";
import { trendingSearchesApi } from "../utils/api";

const useTrendingSearches = () => {
  const {
    data: trendingSearches,
    isPending,
    refetch: refetchTrendingSearches,
  } = useQuery({
    queryKey: ["trending-searches"],
    queryFn: async () => {
      const res = await trendingSearchesApi.get("");

      return res.data;
    },
  });

  return { trendingSearches, isPending, refetchTrendingSearches };
};

export default useTrendingSearches;
