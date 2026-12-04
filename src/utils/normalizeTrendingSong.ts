export const normalizeTrendingSong = (song: any) => {
  const songId =
    song.url?.split("/").filter(Boolean).pop() || song.id;

  const normalizeArtists = (artists: any[] = []) =>
    artists.map((artist) => ({
      id: String(artist.id ?? ""),
      name: artist.name ?? "",
      url: artist.url ?? "",
      image: artist.image ?? [],
      type: artist.type ?? "artist",
    }));

  return {
    id: String(songId),
    name: song.title ?? "",
    type: "song",

    album: {
      id: String(song.album_id ?? ""),
      name: song.album ?? "",
      url: song.album_url ?? "",
    },

    artists: {
      primary: normalizeArtists(song.primary_artists),
      featured: normalizeArtists(song.featured_artists),
      all: normalizeArtists(song.all_artists),
    },

    image: song.image
      ? [{ quality: "500x500", url: song.image }]
      : [],

    duration: song.duration ?? 0,
    language: song.language ?? "",
    playCount: song.play_count ?? 0,
    explicitContent: song.explicit ?? false,
    hasLyrics: song.has_lyrics ?? false,
    lyricsId: null,
    releaseDate: song.release_date ?? "",
    year: String(song.year ?? ""),
    copyright: song.copyright ?? "",
    label: song.label ?? "",
    url: song.url ?? "",

    // Audio URL primary API se fetch karni hogi.
    downloadUrl: [],
  };
};