import { tokenStorage } from './auth.api';
import type { 
  Track, 
  Album, 
  Artist, 
  Genre, 
  Playlist,
  SearchResponse,
  HomePageData 
} from '../types/catalog.types';

const CATALOG_URL = import.meta.env.VITE_CATALOG_URL || 'http://localhost:8082';

class CatalogApi {
  private async request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
    const url = `${CATALOG_URL}${endpoint}`;
    
    const headers: Record<string, string> = {};

    const token = tokenStorage.getAccessToken();
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    if (!(options.body instanceof FormData)) {
      headers['Content-Type'] = 'application/json';
    }

    if (options.headers) {
      Object.assign(headers, options.headers);
    }

    const response = await fetch(url, {
      ...options,
      headers,
    });

    if (!response.ok) {
      const error = await response.text();
      throw new Error(`API Error: ${response.status} - ${error}`);
    }

    const text = await response.text();
    if (!text) return undefined as T;

    return JSON.parse(text);
  }

  // ==================== TRACKS ====================
  
  async getTopTracks(): Promise<Track[]> {
    return this.request<Track[]>('/api/tracks/top');
  }

  async getTrack(id: number): Promise<Track> {
    return this.request<Track>(`/api/tracks/${id}`);
  }

  async recordPlay(trackId: number): Promise<void> {
    await this.request(`/api/tracks/${trackId}/play`, { method: 'POST' });
  }

  // ==================== ALBUMS ====================

  async getNewReleases(): Promise<Album[]> {
    return this.request<Album[]>('/api/albums/new-releases');
  }

  async getAlbum(id: number): Promise<Album> {
    return this.request<Album>(`/api/albums/${id}`);
  }

  // ==================== ARTISTS ====================

  async getPopularArtists(): Promise<Artist[]> {
    return this.request<Artist[]>('/api/artists/popular');
  }

  async getArtist(id: number): Promise<Artist> {
    return this.request<Artist>(`/api/artists/${id}`);
  }

  async getArtistAlbums(artistId: number): Promise<Album[]> {
    return this.request<Album[]>(`/api/artists/${artistId}/albums`);
  }

  async getArtistTopTracks(artistId: number): Promise<Track[]> {
    return this.request<Track[]>(`/api/artists/${artistId}/top-tracks`);
  }

  // ==================== GENRES ====================

  async getGenres(): Promise<Genre[]> {
    return this.request<Genre[]>('/api/genres');
  }

  async getGenre(id: number): Promise<Genre> {
    return this.request<Genre>(`/api/genres/${id}`);
  }

  async getGenreTracks(genreId: number, page = 0, size = 20): Promise<Track[]> {
    const response = await this.request<{ content: Track[] }>(
      `/api/genres/${genreId}/tracks?page=${page}&size=${size}`
    );
    return response.content;
  }

  // ==================== PLAYLISTS ====================

  async uploadPlaylistCover(playlistId: number, cover: File): Promise<Playlist> {
    const formData = new FormData();
    formData.append('cover', cover);

    return this.request<Playlist>(`/api/playlists/${playlistId}/cover`, {
      method: 'POST',
      body: formData,
    });
  }

  async getMyPlaylists(): Promise<Playlist[]> {
    return this.request<Playlist[]>('/api/playlists/my');
  }

  async getPlaylist(id: number): Promise<Playlist> {
    return this.request<Playlist>(`/api/playlists/${id}`);
  }

  async createPlaylist(title: string, description?: string, isPublic = true): Promise<Playlist> {
    return this.request<Playlist>('/api/playlists', {
      method: 'POST',
      body: JSON.stringify({ title, description, isPublic }),
    });
  }

  async updatePlaylist(id: number, data: { title?: string; description?: string; isPublic?: boolean }): Promise<Playlist> {
    return this.request<Playlist>(`/api/playlists/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  async deletePlaylist(id: number): Promise<void> {
    await this.request(`/api/playlists/${id}`, { method: 'DELETE' });
  }

  async addTrackToPlaylist(playlistId: number, trackId: number): Promise<Playlist> {
    return this.request<Playlist>(`/api/playlists/${playlistId}/tracks`, {
      method: 'POST',
      body: JSON.stringify({ trackId }),
    });
  }

  async removeTrackFromPlaylist(playlistId: number, trackId: number): Promise<Playlist> {
    return this.request<Playlist>(`/api/playlists/${playlistId}/tracks/${trackId}`, {
      method: 'DELETE',
    });
  }

  // ==================== SEARCH ====================

  async search(query: string, limit = 10): Promise<SearchResponse> {
    return this.request<SearchResponse>(`/api/search?q=${encodeURIComponent(query)}&limit=${limit}`);
  }

  // ==================== HOME ====================

  async getHomePage(): Promise<HomePageData> {
    return this.request<HomePageData>('/api/home');
  }

  // ==================== MEDIA (ADMIN) ====================

  async uploadTrack(data: {
    audio: File;
    cover?: File;
    title: string;
    artistId: number;
    featuredArtistIds?: number[];
    albumId?: number;
    trackNumber?: number;
    durationMs?: number;
    isExplicit?: boolean;
  }): Promise<Track> {
    const formData = new FormData();
    formData.append('audio', data.audio);
    if (data.cover) formData.append('cover', data.cover);
    formData.append('title', data.title);
    formData.append('artistId', String(data.artistId));
    if (data.featuredArtistIds) {
      data.featuredArtistIds.forEach(id =>
        formData.append('featuredArtistIds', String(id))
      );
    }
    if (data.albumId) formData.append('albumId', String(data.albumId));
    if (data.trackNumber) formData.append('trackNumber', String(data.trackNumber));
    if (data.durationMs) formData.append('durationMs', String(data.durationMs));
    if (data.isExplicit) formData.append('isExplicit', String(data.isExplicit));

    return this.request<Track>('/api/media/upload', {
      method: 'POST',
      body: formData,
    });
  }

  async uploadAlbumCover(albumId: number, cover: File): Promise<{ coverUrl: string }> {
    const formData = new FormData();
    formData.append('cover', cover);

    return this.request<{ coverUrl: string }>(`/api/media/albums/${albumId}/cover`, {
      method: 'POST',
      body: formData,
    });
  }

  async uploadArtistImage(artistId: number, image: File): Promise<{ imageUrl: string }> {
    const formData = new FormData();
    formData.append('image', image);

    return this.request<{ imageUrl: string }>(`/api/media/artists/${artistId}/image`, {
      method: 'POST',
      body: formData,
    });
  }

  async getAllArtists(): Promise<Artist[]> {
    return this.request<Artist[]>('/api/admin/artists');
  }

  async createArtist(data: { name: string; bio?: string; image?: File }): Promise<Artist> {
    const formData = new FormData();
    formData.append('name', data.name);
    if (data.bio) formData.append('bio', data.bio);
    if (data.image) formData.append('image', data.image);

    return this.request<Artist>('/api/admin/artists', {
      method: 'POST',
      body: formData,
    });
  }

  async createAlbum(data: {
    title: string;
    artistId: number;
    cover?: File;
    releaseDate?: string;
    albumType?: string;
  }): Promise<Album> {
    const formData = new FormData();
    formData.append('title', data.title);
    formData.append('artistId', String(data.artistId));
    if (data.cover) formData.append('cover', data.cover);
    if (data.releaseDate) formData.append('releaseDate', data.releaseDate);
    if (data.albumType) formData.append('albumType', data.albumType);

    return this.request<Album>('/api/admin/albums', {
      method: 'POST',
      body: formData,
    });
  }

  async getAllAlbums(): Promise<Album[]> {
    return this.request<Album[]>('/api/admin/albums');
  }

  // ==================== LIKES ====================

  async likeTrack(trackId: number): Promise<void> {
    await this.request(`/api/likes/tracks/${trackId}`, { method: 'POST' });
  }

  async unlikeTrack(trackId: number): Promise<void> {
    await this.request(`/api/likes/tracks/${trackId}`, { method: 'DELETE' });
  }

  async getLikedTracks(): Promise<Track[]> {
    return this.request<Track[]>('/api/likes/tracks');
  }

  async isTrackLiked(trackId: number): Promise<boolean> {
    const res = await this.request<{ liked: boolean }>(`/api/likes/tracks/${trackId}/status`);
    return res.liked;
  }

  // ==================== FOLLOWS ====================

  async followArtist(artistId: number): Promise<void> {
    await this.request(`/api/follows/artists/${artistId}`, { method: 'POST' });
  }

  async unfollowArtist(artistId: number): Promise<void> {
    await this.request(`/api/follows/artists/${artistId}`, { method: 'DELETE' });
  }

  async getFollowedArtists(): Promise<Artist[]> {
    return this.request<Artist[]>('/api/follows/artists');
  }

  async isFollowingArtist(artistId: number): Promise<boolean> {
    const res = await this.request<{ following: boolean }>(`/api/follows/artists/${artistId}/status`);
    return res.following;
  }

  getStreamUrl(trackId: number): string {
    return `${CATALOG_URL}/api/media/stream/${trackId}`;
  }
}

export const catalogApi = new CatalogApi();
export default catalogApi;