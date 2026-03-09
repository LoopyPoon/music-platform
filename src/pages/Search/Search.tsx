import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { IoMusicalNotes, IoPlay, IoPause } from 'react-icons/io5';
import { catalogApi } from '../../api/catalog.api';
import { usePlayerStore } from '../../store/PlayerStore';
import type { Track, Album, Artist, Genre } from '../../types/catalog.types';
import styles from './Search.module.css';

const Search = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const query = searchParams.get('q') || '';
  const { currentTrack, isPlaying, setTrack, togglePlay } = usePlayerStore();

  const [genres, setGenres] = useState<Genre[]>([]);
  const [results, setResults] = useState<{
    tracks: Track[];
    albums: Album[];
    artists: Artist[];
  } | null>(null);
  const [isSearching, setIsSearching] = useState(false);

  // Загружаем жанры из API
  useEffect(() => {
    catalogApi.getGenres()
      .then(data => setGenres(data))
      .catch(err => console.error('Failed to load genres:', err));
  }, []);

  // Поиск
  useEffect(() => {
    if (!query || query.length < 1) {
      setResults(null);
      setIsSearching(false);
      return;
    }

    const doSearch = async () => {
      try {
        setIsSearching(true);
        const data = await catalogApi.search(query);
        setResults(data);
      } catch (err) {
        console.error('Search failed:', err);
      } finally {
        setIsSearching(false);
      }
    };

    const debounce = setTimeout(doSearch, 300);
    return () => clearTimeout(debounce);
  }, [query]);

  const handlePlayTrack = (track: Track) => {
    if (currentTrack?.id === String(track.id)) {
      togglePlay();
    } else {
      setTrack({
        id: String(track.id),
        title: track.title,
        artist: track.artist.name,
        album: track.album?.title || '',
        duration: Math.floor(track.durationMs / 1000),
        coverUrl: track.coverUrl || track.album?.coverUrl || '',
        audioUrl: catalogApi.getStreamUrl(track.id),
      });
      catalogApi.recordPlay(track.id).catch(() => {});
    }
  };

  const isTrackPlaying = (trackId: number) =>
    currentTrack?.id === String(trackId) && isPlaying;

  // ===== Результаты поиска =====
  if (query && query.length >= 1) {
    return (
      <div className={styles.content}>
        {isSearching ? (
          <p className={styles.searchingText}>Ищем «{query}»...</p>
        ) : results && (results.tracks.length > 0 || results.albums.length > 0 || results.artists.length > 0) ? (
          <div className={styles.searchResults}>
            {/* Артисты */}
            {results.artists.length > 0 && (
              <section className={styles.resultSection}>
                <h2 className={styles.resultSectionTitle}>Исполнители</h2>
                <div className={styles.artistsRow}>
                  {results.artists.map((artist) => (
                    <div
                      key={artist.id}
                      className={styles.artistCard}
                      onClick={() => navigate(`/artist/${artist.id}`)}
                    >
                      <div className={styles.artistImage}>
                        <img
                          src={artist.imageUrl || '/default-artist.png'}
                          alt={artist.name}
                          onError={(e) => {
                            (e.target as HTMLImageElement).src = '/default-artist.png';
                          }}
                        />
                      </div>
                      <span className={styles.artistName}>{artist.name}</span>
                      <span className={styles.artistLabel}>Исполнитель</span>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* Треки */}
            {results.tracks.length > 0 && (
              <section className={styles.resultSection}>
                <h2 className={styles.resultSectionTitle}>Треки</h2>
                <div className={styles.tracksList}>
                  {results.tracks.map((track) => (
                    <div
                      key={track.id}
                      className={`${styles.trackItem} ${isTrackPlaying(track.id) ? styles.trackItemPlaying : ''}`}
                      onClick={() => handlePlayTrack(track)}
                    >
                      <img
                        src={track.coverUrl || track.album?.coverUrl || '/default-cover.png'}
                        alt={track.title}
                        className={styles.trackCover}
                        onError={(e) => {
                          (e.target as HTMLImageElement).src = '/default-cover.png';
                        }}
                      />
                      <div className={styles.trackInfo}>
                        <span className={`${styles.trackName} ${isTrackPlaying(track.id) ? styles.trackNamePlaying : ''}`}>
                          {track.title}
                        </span>
                        <span className={styles.trackArtist}>{track.artist.name}</span>
                      </div>
                      <button
                        className={styles.trackPlayBtn}
                        onClick={(e) => {
                          e.stopPropagation();
                          handlePlayTrack(track);
                        }}
                      >
                        {isTrackPlaying(track.id) ? <IoPause /> : <IoPlay />}
                      </button>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* Альбомы */}
            {results.albums.length > 0 && (
              <section className={styles.resultSection}>
                <h2 className={styles.resultSectionTitle}>Альбомы</h2>
                <div className={styles.albumsRow}>
                  {results.albums.map((album) => (
                    <div
                      key={album.id}
                      className={styles.albumCard}
                      onClick={() => navigate(`/album/${album.id}`)}
                    >
                      <img
                        src={album.coverUrl || '/default-cover.png'}
                        alt={album.title}
                        className={styles.albumImage}
                        onError={(e) => {
                          (e.target as HTMLImageElement).src = '/default-cover.png';
                        }}
                      />
                      <span className={styles.albumTitle}>{album.title}</span>
                      <span className={styles.albumArtist}>{album.artist?.name}</span>
                    </div>
                  ))}
                </div>
              </section>
            )}
          </div>
        ) : (
          <div className={styles.noResults}>
            <p>Ничего не найдено по запросу «{query}»</p>
          </div>
        )}
      </div>
    );
  }

  // ===== Категории (жанры из API) =====
  return (
    <div className={styles.content}>
      <h1 className={styles.title}>Найди что-нибудь новое</h1>

      {genres.length > 0 && (
        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>Жанры</h2>
          <div className={styles.categoriesGrid}>
            {genres.map((genre) => (
              <div
                key={genre.id}
                className={styles.categoryCard}
                style={{ backgroundColor: genre.color || '#333' }}
                onClick={() => navigate(`/genre/${genre.id}`)}
              >
                {genre.coverUrl && (
                  <img
                    src={genre.coverUrl}
                    alt={genre.name}
                    className={styles.categoryImage}
                    onError={(e) => {
                      (e.target as HTMLImageElement).style.display = 'none';
                    }}
                  />
                )}
                <span className={styles.categoryTitle}>{genre.name}</span>
              </div>
            ))}
          </div>
        </section>
      )}

      {genres.length === 0 && (
        <div className={styles.noResults}>
          <IoMusicalNotes style={{ fontSize: 48, marginBottom: 16, color: '#a7a7a7' }} />
          <p>Загрузка жанров...</p>
        </div>
      )}
    </div>
  );
};

export default Search;