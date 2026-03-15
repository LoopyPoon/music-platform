export interface Track {
  id: string;
  title: string;
  artist: string;
  album: string;
  duration: number;
  coverUrl: string;
  audioUrl: string;
}

export interface Playlist {
  id: string;
  name: string;
  description?: string;
  coverUrl: string;
  tracks: Track[];
  owner: string;
  isPublic: boolean;
}

export interface Artist {
  id: string;
  name: string;
  imageUrl: string;
  genres: string[];
}

export interface Album {
  id: string;
  title: string;
  artist: Artist;
  coverUrl: string;
  releaseDate: string;
  tracks: Track[];
}

export interface User {
  id: string;
  username: string;
  email: string;
  avatarUrl?: string;
  playlists: Playlist[];
  likedTracks: Track[];
}
