import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  IoArrowBack,
  IoPlay,
  IoPause,
  IoMusicalNotes
} from 'react-icons/io5';
import { usePlayerStore } from '../../store/PlayerStore';
import { useAuth } from '../../context/AuthContext';
import { catalogApi } from '../../api/catalog.api';
import type { Genre as GenreType, Track } from '../../types/catalog.types';
import styles from './Genre.module.css';

const formatDuration = (ms: number): string => {
  const mins = Math.floor(ms / 60000);
  const secs = Math.floor((ms % 60000) / 1000);
  return `${mins}:${secs.toString().padStart(2, '0')}`;
};

const Genre = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const { currentTrack, isPlaying, setTrack, togglePlay } = usePlayerStore();

  const [genre, setGenre] = useState<GenreType | null>(null);
  const [tracks, setTracks] = useState<Track[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [likedTracks, setLikedTracks] = useState<Set<number>>(new Set());

  // 1. Загружаем жанр и треки
  useEffect(() => {
    if (!id) return;

    const loadGenre = async () => {
      setLoading(true);
      setError(null);
      try {
        const [genreData, tracksData] = await Promise.all([
          catalogApi.getGenre(Number(id)),
          catalogApi.getGenreTracks(Number(id), 0, 50),
        ]);
        setGenre(genreData);
        setTracks(tracksData);
      } catch (e) {
        console.error('Failed to load genre:', e);
        setError('Не удалось загрузить жанр');
      } finally {
        setLoading(false);
      }
    };

    loadGenre();
  }, [id]);

  // 2. Загружаем лайки
  useEffect(() => {
    if (!isAuthenticated || tracks.length === 0) return;

    const loadLikes = async () => {
      const liked = new Set<number>();
      for (const track of tracks) {
        try {
          const isLiked = await catalogApi.isTrackLiked(track.id);
          if (isLiked) liked.add(track.id);
        } catch { /* ignore */ }
      }
      setLikedTracks(liked);
    };

    loadLikes();
  }, [isAuthenticated, tracks]);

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

  const handlePlayAll = () => {
    if (tracks.length > 0) {
      if (currentTrack && tracks.some(t => String(t.id) === currentTrack.id)) {
        togglePlay();
      } else {
        handlePlayTrack(tracks[0]);
      }
    }
  };

  const toggleTrackLike = async (trackId: number, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!isAuthenticated) return;

    const wasLiked = likedTracks.has(trackId);

    setLikedTracks(prev => {
      const next = new Set(prev);
      wasLiked ? next.delete(trackId) : next.add(trackId);
      return next;
    });

    try {
      wasLiked
        ? await catalogApi.unlikeTrack(trackId)
        : await catalogApi.likeTrack(trackId);
    } catch {
      setLikedTracks(prev => {
        const next = new Set(prev);
        wasLiked ? next.add(trackId) : next.delete(trackId);
        return next;
      });
    }
  };

  const isTrackPlaying = (trackId: number) =>
    currentTrack?.id === String(trackId) && isPlaying;

  const isCurrentGenre = tracks.some(t => String(t.id) === currentTrack?.id);

  if (loading) {
    return <div className={styles.genre}><div className={styles.loading}>Загрузка...</div></div>;
  }

  if (error || !genre) {
    return (
      <div className={styles.genre}>
        <div className={styles.header}>
          <button className={styles.backButton} onClick={() => navigate(-1)}>
            <IoArrowBack />
          </button>
        </div>
        <div className={styles.error}>{error || 'Жанр не найден'}</div>
      </div>
    );
  }

  return (
    <div className={styles.genre}>
      {/* Шапка */}
      <div
        className={styles.header}
        style={{
          background: genre.color
            ? `linear-gradient(180deg, ${genre.color} 0%, var(--color-bg-base) 100%)`
            : undefined
        }}
      >
        <button className={styles.backButton} onClick={() => navigate(-1)}>
          <IoArrowBack />
        </button>
        <h1 className={styles.title}>{genre.name}</h1>
      </div>

      {/* Кнопка Play All */}
      {tracks.length > 0 && (
        <div className={styles.controls}>
          <button className={styles.playButton} onClick={handlePlayAll}>
            {isPlaying && isCurrentGenre ? <IoPause /> : <IoPlay />}
          </button>
        </div>
      )}

      {/* Треки */}
      <div className={styles.content}>
        {tracks.length === 0 ? (
          <div className={styles.empty}>
            <IoMusicalNotes style={{ fontSize: 48, marginBottom: 16 }} />
            <p>В этом жанре пока нет треков</p>
          </div>
        ) : (
          <section className={styles.section}>
            <h2 className={styles.sectionTitle}>Треки</h2>
            <div className={styles.trackList}>
              {tracks.map((track, index) => (
                <div
                  key={track.id}
                  className={`${styles.trackRow} ${isTrackPlaying(track.id) ? styles.trackRowPlaying : ''}`}
                  onClick={() => handlePlayTrack(track)}
                >
                  {/* Номер */}
                  <div className={styles.trackNumber}>
                    <span className={styles.number}>
                      {isTrackPlaying(track.id) ? (
                        <img
                          src="https://open.spotifycdn.com/cdn/images/equaliser-animated-green.f5eb96f2.gif"
                          alt="Playing"
                          width="14"
                          height="14"
                        />
                      ) : (
                        index + 1
                      )}
                    </span>
                    <span className={styles.playIcon}>
                      {isTrackPlaying(track.id) ? <IoPause /> : <IoPlay />}
                    </span>
                  </div>

                  {/* Обложка + инфо */}
                  <div className={styles.trackInfo}>
                    <div className={styles.trackCover}>
                      <img
                        src={track.coverUrl || track.album?.coverUrl || '/default-cover.png'}
                        alt={track.title}
                        onError={(e) => {
                          (e.target as HTMLImageElement).src = '/default-cover.png';
                        }}
                      />
                    </div>
                    <div className={styles.trackDetails}>
                      <span className={styles.trackTitle}>
                        {track.isExplicit && <span className={styles.explicit}>E</span>}
                        {track.title}
                      </span>
                      <span
                        className={styles.trackArtist}
                        onClick={(e) => {
                          e.stopPropagation();
                          navigate(`/artist/${track.artist.id}`);
                        }}
                      >
                        {track.artist.name}
                      </span>
                    </div>
                  </div>

                  {/* Альбом */}
                  <div
                    className={`${styles.trackAlbum} ${styles.hideOnMobile}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      if (track.album) navigate(`/album/${track.album.id}`);
                    }}
                  >
                    {track.album?.title}
                  </div>

                  {/* Длительность */}
                  <div className={styles.trackDuration}>
                    <span className={styles.duration}>{formatDuration(track.durationMs)}</span>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
};

export default Genre;