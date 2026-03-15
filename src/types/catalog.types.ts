export interface Artist {
  id: number;
  name: string;
  imageUrl: string | null;
  bio?: string;
  monthlyListeners?: number;
  isVerified?: boolean;
  genres?: Genre[];
}

export interface Album {
  id: number;
  title: string;
  coverUrl: string | null;
  releaseDate: string;
  albumType: 'ALBUM' | 'SINGLE' | 'EP' | 'COMPILATION';
  artist?: Artist;
  tracks?: Track[];
  tracksCount?: number;
  totalDurationMs?: number;
}

export interface Track {
  id: number;
  title: string;
  artist: Artist;
  featuredArtists?: Artist[];
  album: Album | null;
  trackNumber: number | null;
  durationMs: number;
  audioUrl: string | null;
  coverUrl: string | null;
  isExplicit: boolean;
  playCount: number;
}

export interface Genre {
  id: number;
  name: string;
  slug: string;
  coverUrl: string | null;
  color: string | null;
}

export interface Playlist {
  id: number;
  title: string;
  description: string | null;
  coverUrl: string | null;
  ownerId: string;
  isPublic: boolean;
  tracksCount: number;
  totalDurationMs?: number;
  tracks?: PlaylistTrack[];
  createdAt?: string;
  updatedAt?: string;
}

export interface PlaylistTrack {
  id: number;
  track: Track;
  position: number;
  addedAt: string;
  addedBy: string;
}

export interface SearchResponse {
  tracks: Track[];
  albums: Album[];
  artists: Artist[];
  playlists: Playlist[];
}

export interface HomePageData {
  recentPlaylists: Playlist[];
  newReleases: Album[];
  topTracks: Track[];
  popularArtists: Artist[];
  genres: Genre[];
}