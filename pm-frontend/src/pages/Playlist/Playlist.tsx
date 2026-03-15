import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  IoPlay,
  IoPause,
  IoHeart,
  IoHeartOutline,
  IoEllipsisHorizontal,
  IoShuffle,
  IoArrowBack,
  IoMusicalNotes,
  IoTrash,
  IoAdd,
  IoPencil,
} from 'react-icons/io5';
import { usePlayerStore } from '../../store/PlayerStore';
import { useAuth } from '../../context/AuthContext';
import { catalogApi } from '../../api/catalog.api';
import AddToPlaylist from '../../components/AddToPlaylist/AddToPlaylist';
import type { Playlist as PlaylistType, Track } from '../../types/catalog.types';
import styles from './Playlist.module.css';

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

const formatDateAdded = (dateStr: string): string => {
  const date = new Date(dateStr);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
  if (diffDays === 0) return 'Сегодня';
  if (diffDays === 1) return 'Вчера';
  if (diffDays < 7) return `${diffDays} дней назад`;
  if (diffDays < 30) return `${Math.floor(diffDays / 7)} нед. назад`;
  if (diffDays < 365) return `${Math.floor(diffDays / 30)} мес. назад`;
  return date.toLocaleDateString('ru-RU');
};

const Playlist = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const { currentTrack, isPlaying, togglePlay } = usePlayerStore();

  const [playlist, setPlaylist] = useState<PlaylistType | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [likedTracks, setLikedTracks] = useState<Set<number>>(new Set());
  const [addToPlaylistTrackId, setAddToPlaylistTrackId] = useState<number | null>(null);
  const [showMenu, setShowMenu] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editTitle, setEditTitle] = useState('');
  const [editDescription, setEditDescription] = useState('');

  const coverInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!id) return;
    const loadPlaylist = async () => {
      setLoading(true);
      setError(null);
      try {
        const data = await catalogApi.getPlaylist(Number(id));
        setPlaylist(data);
        setEditTitle(data.title);
        setEditDescription(data.description || '');
      } catch (e) {
        console.error('Failed to load playlist:', e);
        setError('Не удалось загрузить плейлист');
      } finally {
        setLoading(false);
      }
    };
    loadPlaylist();
  }, [id]);

  useEffect(() => {
    if (!isAuthenticated || !playlist?.tracks?.length) return;
    const loadLikes = async () => {
      const liked = new Set<number>();
      for (const pt of playlist.tracks!) {
        try {
          const isLiked = await catalogApi.isTrackLiked(pt.track.id);
          if (isLiked) liked.add(pt.track.id);
        } catch { /* ignore */ }
      }
      setLikedTracks(liked);
    };
    loadLikes();
  }, [isAuthenticated, playlist]);

  const playlistTracks = playlist?.tracks || [];
  const isOwner = isAuthenticated && playlist?.ownerId;

  const handlePlayTrack = (track: Track, index?: number) => {
    const queueTracks = playlistTracks.map(pt => ({
      id: String(pt.track.id),
      title: pt.track.title,
      artist: pt.track.artist.name,
      album: pt.track.album?.title || '',
      duration: Math.floor(pt.track.durationMs / 1000),
      coverUrl: pt.track.coverUrl || pt.track.album?.coverUrl || '',
      audioUrl: catalogApi.getStreamUrl(pt.track.id),
    }));
    const trackIndex = index !== undefined ? index : playlistTracks.findIndex(pt => pt.track.id === track.id);
    if (currentTrack?.id === String(track.id)) {
      togglePlay();
    } else {
      const { setQueue, setTrack } = usePlayerStore.getState();
      setQueue(queueTracks, trackIndex);
      setTrack(queueTracks[trackIndex]);
      catalogApi.recordPlay(track.id).catch(() => {});
    }
  };

  const handlePlayAll = () => {
    if (playlistTracks.length > 0) {
      const firstTrack = playlistTracks[0].track;
      if (currentTrack && playlistTracks.some(pt => String(pt.track.id) === currentTrack.id)) {
        togglePlay();
      } else {
        handlePlayTrack(firstTrack, 0);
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
      wasLiked ? await catalogApi.unlikeTrack(trackId) : await catalogApi.likeTrack(trackId);
    } catch {
      setLikedTracks(prev => {
        const next = new Set(prev);
        wasLiked ? next.add(trackId) : next.delete(trackId);
        return next;
      });
    }
  };

  const handleRemoveTrack = async (trackId: number, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!playlist) return;
    try {
      const updated = await catalogApi.removeTrackFromPlaylist(playlist.id, trackId);
      setPlaylist(updated);
    } catch (err) {
      console.error('Failed to remove track:', err);
    }
  };

  const handleDeletePlaylist = async () => {
    if (!playlist || !window.confirm('Удалить плейлист «' + playlist.title + '»?')) return;
    try {
      await catalogApi.deletePlaylist(playlist.id);
      navigate('/library');
    } catch (err) {
      console.error('Failed to delete playlist:', err);
    }
  };

  const handleSaveEdit = async () => {
    if (!playlist || !editTitle.trim()) return;
    try {
      const updated = await catalogApi.updatePlaylist(playlist.id, {
        title: editTitle.trim(),
        description: editDescription.trim() || undefined,
      });
      setPlaylist(updated);
      setIsEditing(false);
    } catch (err) {
      console.error('Failed to update playlist:', err);
    }
  };

  const handleCoverUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !playlist) return;
    try {
      await catalogApi.uploadPlaylistCover(playlist.id, file);
      const updated = await catalogApi.getPlaylist(playlist.id);
      setPlaylist(updated);
    } catch (err) {
      console.error('Failed to upload cover:', err);
    }
    if (coverInputRef.current) {
      coverInputRef.current.value = '';
    }
  };

  const isTrackPlaying = (trackId: number) =>
    currentTrack?.id === String(trackId) && isPlaying;

  const isCurrentPlaylist = playlistTracks.some(pt => String(pt.track.id) === currentTrack?.id);

  const getTrackArtists = (track: Track): string => {
    let result = track.artist.name;
    if (track.featuredArtists && track.featuredArtists.length > 0) {
      result += ', ' + track.featuredArtists.map(a => a.name).join(', ');
    }
    return result;
  };

  if (loading) {
    return <div className={styles.playlist}><div className={styles.loading}>Загрузка...</div></div>;
  }

  if (error || !playlist) {
    return (
      <div className={styles.playlist}>
        <button className={styles.backButton} onClick={() => navigate(-1)}><IoArrowBack /></button>
        <div className={styles.error}>{error || 'Плейлист не найден'}</div>
      </div>
    );
  }

  return (
    <div className={styles.playlist}>
      {/* ===== HERO HEADER ===== */}
      <div className={styles.header}>
        <button className={styles.backButton} onClick={() => navigate(-1)}>
          <IoArrowBack />
        </button>

        <div className={styles.heroBackground} />
        <div className={styles.heroGradient} />

        <div className={styles.heroContent}>
          <div
            className={styles.cover}
            onClick={() => isOwner && coverInputRef.current?.click()}
          >
            {playlist.coverUrl ? (
              <img src={playlist.coverUrl} alt={playlist.title} />
            ) : (
              <div className={styles.coverPlaceholder}>
                <IoMusicalNotes />
              </div>
            )}
            {isOwner && (
              <div className={styles.coverEditOverlay}>
                <IoPencil />
              </div>
            )}
          </div>

          <input
            ref={coverInputRef}
            type="file"
            accept="image/*"
            style={{ display: 'none' }}
            onChange={handleCoverUpload}
          />

          <div className={styles.info}>
            <span className={styles.type}>Плейлист</span>

            {isEditing ? (
              <div className={styles.editForm}>
                <input
                  className={styles.editTitleInput}
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  placeholder="Название плейлиста"
                  autoFocus
                />
                <textarea
                  className={styles.editDescInput}
                  value={editDescription}
                  onChange={(e) => setEditDescription(e.target.value)}
                  placeholder="Описание (необязательно)"
                  rows={2}
                />
                <div className={styles.editActions}>
                  <button className={styles.editSaveBtn} onClick={handleSaveEdit}>
                    Сохранить
                  </button>
                  <button className={styles.editCancelBtn} onClick={() => {
                    setIsEditing(false);
                    setEditTitle(playlist.title);
                    setEditDescription(playlist.description || '');
                  }}>
                    Отмена
                  </button>
                </div>
              </div>
            ) : (
              <>
                <h1
                  className={styles.title}
                  onClick={() => isOwner && setIsEditing(true)}
                  style={isOwner ? { cursor: 'pointer' } : undefined}
                >
                  {playlist.title}
                </h1>
                {playlist.description && (
                  <p className={styles.description}>{playlist.description}</p>
                )}
              </>
            )}

            <div className={styles.meta}>
              <span className={styles.owner}>Мой плейлист</span>
              <span className={styles.dot}>•</span>
              <span className={styles.stats}>{playlist.tracksCount} треков</span>
              {playlist.totalDurationMs ? (
                <>
                  <span className={styles.dot}>•</span>
                  <span className={styles.stats}>
                    около {formatTotalDuration(playlist.totalDurationMs)}
                  </span>
                </>
              ) : null}
            </div>
          </div>
        </div>
      </div>

      {/* ===== CONTROLS ===== */}
      <div className={styles.controls}>
        <button className={styles.playButton} onClick={handlePlayAll}>
          {isPlaying && isCurrentPlaylist ? <IoPause /> : <IoPlay />}
          <span>{isPlaying && isCurrentPlaylist ? 'Пауза' : 'Слушать'}</span>
        </button>

        <button className={styles.shuffleButton}>
          <IoShuffle />
          <span>Перемешать</span>
        </button>

        {isOwner && (
          <div className={styles.menuWrapper}>
            <button
              className={styles.moreButton}
              onClick={() => setShowMenu(!showMenu)}
            >
              <IoEllipsisHorizontal />
            </button>

            {showMenu && (
              <>
                <div className={styles.menuBackdrop} onClick={() => setShowMenu(false)} />
                <div className={styles.menu}>
                  <button
                    className={styles.menuItem}
                    onClick={() => { setIsEditing(true); setShowMenu(false); }}
                  >
                    <IoPencil /> Редактировать
                  </button>
                  <button
                    className={`${styles.menuItem} ${styles.menuItemDanger}`}
                    onClick={() => { handleDeletePlaylist(); setShowMenu(false); }}
                  >
                    <IoTrash /> Удалить плейлист
                  </button>
                </div>
              </>
            )}
          </div>
        )}
      </div>

      {/* ===== TRACK TABLE ===== */}
      <div className={styles.tracksSection}>
        <div className={styles.tracksHeader}>
          <span>#</span>
          <span>Название</span>
          <span className={styles.hideOnMobile}>Альбом</span>
          <span className={styles.hideOnTablet}>Добавлен</span>
          <span>Время</span>
          <span></span>
        </div>

        <div className={styles.trackList}>
          {playlistTracks.length === 0 ? (
            <div className={styles.emptyTracks}>
              <IoMusicalNotes style={{ fontSize: 48, marginBottom: 16, color: 'rgba(255,255,255,0.3)' }} />
              <p>Плейлист пуст</p>
              <p className={styles.emptyHint}>Добавляйте треки кнопкой + на страницах альбомов и артистов</p>
            </div>
          ) : (
            playlistTracks.map((pt, index) => {
              const track = pt.track;
              return (
                <div
                  key={pt.id}
                  className={`${styles.trackRow} ${isTrackPlaying(track.id) ? styles.playing : ''}`}
                  onClick={() => handlePlayTrack(track, index)}
                >
                  <div className={styles.trackNumber}>
                    <span className={styles.number}>
                      {isTrackPlaying(track.id) ? (
                        <img
                          src="https://open.spotifycdn.com/cdn/images/equaliser-animated-green.f5eb96f2.gif"
                          alt="Playing" width="14" height="14"
                        />
                      ) : (
                        index + 1
                      )}
                    </span>
                    <span className={styles.playIcon}>
                      {isTrackPlaying(track.id) ? <IoPause /> : <IoPlay />}
                    </span>
                  </div>

                  <div className={styles.trackInfo}>
                    <div className={styles.trackCover}>
                      {(track.coverUrl || track.album?.coverUrl) ? (
                        <img
                          src={track.coverUrl || track.album?.coverUrl || ''}
                          alt={track.title}
                          onError={(e) => {
                            (e.target as HTMLImageElement).style.display = 'none';
                          }}
                        />
                      ) : (
                        <div className={styles.trackCoverPlaceholder} />
                      )}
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
                        {getTrackArtists(track)}
                      </span>
                    </div>
                  </div>

                  <div
                    className={`${styles.trackAlbum} ${styles.hideOnMobile}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      if (track.album) navigate(`/album/${track.album.id}`);
                    }}
                  >
                    {track.album?.title}
                  </div>

                  <div className={`${styles.trackDate} ${styles.hideOnTablet}`}>
                    {pt.addedAt ? formatDateAdded(pt.addedAt) : ''}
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
                          title="Добавить в другой плейлист"
                        >
                          <IoAdd />
                        </button>
                        {isOwner && (
                          <button
                            className={styles.removeButton}
                            onClick={(e) => handleRemoveTrack(track.id, e)}
                            title="Удалить из плейлиста"
                          >
                            <IoTrash />
                          </button>
                        )}
                      </>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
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

export default Playlist;