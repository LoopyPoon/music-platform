import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  IoPlay,
  IoPause,
  IoHeart,
  IoHeartOutline,
  IoEllipsisHorizontal,
  IoArrowBack,
  IoShuffle,
  IoAdd,
} from 'react-icons/io5';
import { usePlayerStore } from '../../store/PlayerStore';
import { useAuth } from '../../context/AuthContext';
import catalogApi from '../../api/catalog.api';
import AddToPlaylist from '../../components/AddToPlaylist/AddToPlaylist';
import type { Album as AlbumType, Track } from '../../types/catalog.types';
import styles from './Album.module.css';

const formatDuration = (ms: number): string => {
  const mins = Math.floor(ms / 60000);
  const secs = Math.floor((ms % 60000) / 1000);
  return `${mins}:${secs.toString().padStart(2, '0')}`;
};

const formatTotalDuration = (ms: number): string => {
  const totalMinutes = Math.floor(ms / 60000);
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  if (hours > 0) return `${hours} ч ${minutes} мин`;
  return `${minutes} мин`;
};

const Album = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const { currentTrack, isPlaying, togglePlay } = usePlayerStore();

  const [album, setAlbum] = useState<AlbumType | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [likedTracks, setLikedTracks] = useState<Set<number>>(new Set());
  const [addToPlaylistTrackId, setAddToPlaylistTrackId] = useState<number | null>(null);

  useEffect(() => {
    if (!id) return;
    const loadAlbum = async () => {
      setLoading(true);
      setError(null);
      try {
        const data = await catalogApi.getAlbum(Number(id));
        setAlbum(data);
      } catch (e) {
        console.error('Failed to load album:', e);
        setError('Не удалось загрузить альбом');
      } finally {
        setLoading(false);
      }
    };
    loadAlbum();
  }, [id]);

  useEffect(() => {
    if (!isAuthenticated || !album?.tracks?.length) return;
    const loadLikes = async () => {
      const liked = new Set<number>();
      for (const track of album.tracks!) {
        try {
          const isLiked = await catalogApi.isTrackLiked(track.id);
          if (isLiked) liked.add(track.id);
        } catch { /* ignore */ }
      }
      setLikedTracks(liked);
    };
    loadLikes();
  }, [isAuthenticated, album]);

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
      wasLiked ? await catalogApi.unlikeTrack(trackId) : await catalogApi.likeTrack(trackId);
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

  if (loading) {
    return <div className={styles.album}><div className={styles.loading}>Загрузка...</div></div>;
  }

  if (error || !album) {
    return (
      <div className={styles.album}>
        <button className={styles.backButton} onClick={() => navigate(-1)}><IoArrowBack /></button>
        <div className={styles.error}>{error || 'Альбом не найден'}</div>
      </div>
    );
  }

  const releaseYear = album.releaseDate ? new Date(album.releaseDate).getFullYear() : '';
  const tracks = album.tracks || [];
  const albumCover = album.coverUrl || tracks.find(t => t.coverUrl)?.coverUrl || null;
  const isCurrentAlbum = tracks.some(t => String(t.id) === currentTrack?.id);

  const getTrackArtists = (track: Track): string => {
    let result = track.artist.name;
    if (track.featuredArtists && track.featuredArtists.length > 0) {
      result += ', ' + track.featuredArtists.map(a => a.name).join(', ');
    }
    return result;
  };

  const playTrack = (track: Track, index?: number) => {
    const queueTracks = tracks.map(t => ({
      id: String(t.id),
      title: t.title,
      artist: t.artist.name,
      album: album.title || '',
      duration: Math.floor(t.durationMs / 1000),
      coverUrl: t.coverUrl || albumCover || '',
      audioUrl: catalogApi.getStreamUrl(t.id),
    }));
    const trackIndex = index !== undefined ? index : tracks.findIndex(t => t.id === track.id);
    if (currentTrack?.id === String(track.id)) {
      togglePlay();
    } else {
      const { setQueue, setTrack } = usePlayerStore.getState();
      setQueue(queueTracks, trackIndex);
      setTrack(queueTracks[trackIndex]);
      catalogApi.recordPlay(track.id).catch(() => {});
    }
  };

  const playAll = () => {
    if (tracks.length) {
      if (currentTrack && tracks.some(t => String(t.id) === currentTrack.id)) {
        togglePlay();
      } else {
        playTrack(tracks[0], 0);
      }
    }
  };

  return (
    <div className={styles.album}>
      {/* ===== HERO HEADER ===== */}
      <div className={styles.header}>
        <button className={styles.backButton} onClick={() => navigate(-1)}>
          <IoArrowBack />
        </button>

        {albumCover ? (
          <div className={styles.heroBackground}>
            <img src={albumCover} alt="" />
          </div>
        ) : (
          <div className={styles.heroPlaceholder} />
        )}
        <div className={styles.heroGradient} />

        <div className={styles.heroContent}>
          <div className={styles.cover}>
            {albumCover ? (
              <img src={albumCover} alt={album.title} />
            ) : (
              <div className={styles.coverPlaceholder} />
            )}
          </div>
          <div className={styles.info}>
            <span className={styles.type}>
              {album.albumType === 'SINGLE' ? 'Сингл' :
               album.albumType === 'EP' ? 'EP' :
               album.albumType === 'COMPILATION' ? 'Сборник' : 'Альбом'}
            </span>
            <h1 className={styles.title}>{album.title}</h1>
            <div className={styles.meta}>
              {album.artist && (
                <span
                  className={styles.artistLink}
                  onClick={() => navigate(`/artist/${album.artist!.id}`)}
                >
                  {album.artist.name}
                </span>
              )}
              {releaseYear && (
                <>
                  <span className={styles.dot}>•</span>
                  <span className={styles.year}>{releaseYear}</span>
                </>
              )}
              <span className={styles.dot}>•</span>
              <span className={styles.stats}>
                {tracks.length} треков
                {album.totalDurationMs ? `, ${formatTotalDuration(album.totalDurationMs)}` : ''}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* ===== CONTROLS ===== */}
      <div className={styles.controls}>
        <button className={styles.playButton} onClick={playAll}>
          {isPlaying && isCurrentAlbum ? <IoPause /> : <IoPlay />}
          <span>{isPlaying && isCurrentAlbum ? 'Пауза' : 'Слушать'}</span>
        </button>
        <button className={styles.shuffleButton}>
          <IoShuffle />
          <span>Перемешать</span>
        </button>
        <button className={styles.moreButton}>
          <IoEllipsisHorizontal />
        </button>
      </div>

      {/* ===== TRACK TABLE ===== */}
      <div className={styles.tracksSection}>
        <div className={styles.tracksHeader}>
          <span>#</span>
          <span>Название</span>
          <span>Исполнитель</span>
          <span>Время</span>
          <span></span>
        </div>

        <div className={styles.trackList}>
          {tracks.map((track, index) => (
            <div
              key={track.id}
              className={`${styles.trackRow} ${isTrackPlaying(track.id) ? styles.playing : ''}`}
              onClick={() => playTrack(track, index)}
            >
              <div className={styles.trackNumber}>
                <span className={styles.number}>
                  {isTrackPlaying(track.id) ? (
                    <img
                      src="https://open.spotifycdn.com/cdn/images/equaliser-animated-green.f5eb96f2.gif"
                      alt="Playing" width="14" height="14"
                    />
                  ) : (
                    track.trackNumber || index + 1
                  )}
                </span>
                <span className={styles.playIcon}>
                  {isTrackPlaying(track.id) ? <IoPause /> : <IoPlay />}
                </span>
              </div>

              <div className={styles.trackTitleCell}>
                <span className={styles.trackTitle}>
                  {track.isExplicit && <span className={styles.explicit}>E</span>}
                  {track.title}
                </span>
              </div>

              <div className={styles.trackArtistCell}>
                <span
                  className={styles.trackArtist}
                  onClick={(e) => {
                    e.stopPropagation();
                    navigate(`/artist/${track.artist.id}`);
                  }}
                >
                  {getTrackArtists(track)}
                </span>
              </div>

              <div className={styles.trackDuration}>
                {formatDuration(track.durationMs)}
              </div>

              <div className={styles.trackActions}>
                {isAuthenticated && (
                  <>
                    <button
                      className={`${styles.likeButton} ${likedTracks.has(track.id) ? styles.liked : ''}`}
                      onClick={(e) => toggleTrackLike(track.id, e)}
                    >
                      {likedTracks.has(track.id) ? <IoHeart /> : <IoHeartOutline />}
                    </button>
                    <button
                      className={styles.addButton}
                      onClick={(e) => {
                        e.stopPropagation();
                        setAddToPlaylistTrackId(track.id);
                      }}
                      title="Добавить в плейлист"
                    >
                      <IoAdd />
                    </button>
                  </>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className={styles.copyright}>
        <p>© {releaseYear} {album.artist?.name}</p>
      </div>

      {addToPlaylistTrackId !== null && (
        <AddToPlaylist
          trackId={addToPlaylistTrackId}
          onClose={() => setAddToPlaylistTrackId(null)}
        />
      )}
    </div>
  );
};

export default Album;