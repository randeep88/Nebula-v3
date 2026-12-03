import axios from "axios";

const API_SERVERS = [
  process.env.EXPO_PUBLIC_SONG_API,
  process.env.EXPO_PUBLIC_SUGGESTED_SONG_API,
].filter(Boolean) as string[];

export const api = axios.create({
  baseURL: API_SERVERS[0],
  timeout: 10000,
});

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const config = error.config;

    if (!config) {
      return Promise.reject(error);
    }

    const status = error.response?.status;

    const shouldFailover = !status || status === 429 || status >= 500;

    if (!shouldFailover) {
      return Promise.reject(error);
    }

    if (config._retry) {
      return Promise.reject(error);
    }

    config._retry = true;

    const currentBaseURL = config.baseURL;

    const currentIndex = API_SERVERS.indexOf(currentBaseURL);

    const nextIndex = currentIndex + 1;

    if (nextIndex >= API_SERVERS.length) {
      return Promise.reject(error);
    }

    config.baseURL = API_SERVERS[nextIndex];

    return api.request(config);
  },
);

//secondary API with same data as primary one, here only using for suggested songs, will fallback to this whenever primary one gets rate limited
export const suggestedSongApi = axios.create({
  baseURL: process.env.EXPO_PUBLIC_SUGGESTED_SONG_API,
});

//This API fetches trending searches, it is used in search screen
export const trendingSearchesApi = axios.create({
  baseURL: process.env.EXPO_PUBLIC_TRENDING_SEARCHES_API,
});

export const lyricsApi = axios.create({
  baseURL: "https://lrclib.net/api",
  headers: {
    "X-User-Agent": "Nebula/1.0",
  },
});
