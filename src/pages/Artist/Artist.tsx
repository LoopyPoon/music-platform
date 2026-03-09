import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  IoPlay,
  IoPause,
  IoShuffle,
  IoPersonAdd,
  IoCheckmark,
  IoEllipsisHorizontal,
  IoArrowBack,
  IoHeart,
  IoHeartOutline,
  IoAdd,
} from 'react-icons/io5';
import { Loader } from '../../components/UI';
import { usePlayerStore } from '../../store/PlayerStore';
import { useAuth } from '../../context/AuthContext';
import catalogApi from '../../api/catalog.api';
import AddToPlaylist from '../../components/AddToPlaylist/AddToPlaylist';
import type {
  Artist as ArtistType,
  Track,
  Album as AlbumType
} from '../../types/catalog.types';
import styles from './Artist.module.css';

const formatNumber = (num: number): string => {
  if (num >= 1000000) return `${(num / 1000000).toFixed(1)} млн`;
  if (num >= 1000) return `${(num / 1000).toFixed(0)} тыс`;
  return num.toString();
};

const formatDuration = (ms: number): string => {
  const mins = Math.floor(ms / 60000);
  const secs = Math.floor((ms % 60000) / 1000);
  return `${mins}:${secs.toString().padStart(2, '0')}`;
};

const Artist = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const { currentTrack, isPlaying, setTrack, togglePlay } = usePlayerStore();

  const [artist, setArtist] = useState<ArtistType | null>(null);
  const [topTracks, setTopTracks] = useState<Track[]>([]);
  const [albums, setAlbums] = useState<AlbumType[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isFollowing, setIsFollowing] = useState(false);
  const [showAllTracks, setShowAllTracks] = useState(false);
  const [likedTracks, setLikedTracks] = useState<Set<number>>(new Set());
  const [addToPlaylistTrackId, setAddToPlaylistTrackId] = useState<number | null>(null);

  useEffect(() => {
    if (!id) return;
    const load = async () => {
      setLoading(true);
      setError(null);
      try {
        const [artistData, tracksData, albumsData] = await Promise.all([
          catalogApi.getArtist(Number(id)),
          catalogApi.getArtistTopTracks(Number(id)).catch(() => []),
          catalogApi.getArtistAlbums(Number(id)).catch(() => []),
        ]);
        setArtist(artistData);
        setTopTracks(tracksData);
        setAlbums(albumsData);
      } catch (e) {
        console.error('Failed to load artist:', e);
        setError('Не удалось загрузить артиста');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [id]);

  useEffect(() => {
    if (!isAuthenticated || !id) return;
    catalogApi.isFollowingArtist(Number(id)).then(setIsFollowing).catch(() => {});
  }, [isAuthenticated, id]);

  useEffect(() => {
    if (!isAuthenticated || !topTracks.length) return;
    const loadLikes = async () => {
      const liked = new Set<number>();
      for (const track of topTracks) {
        try {
          if (await catalogApi.isTrackLiked(track.id)) liked.add(track.id);
        } catch { /* ignore */ }
      }
      setLikedTracks(liked);
    };
    loadLikes();
  }, [isAuthenticated, topTracks]);

  const handleFollow = async () => {
    if (!isAuthenticated || !id) return;
    const was = isFollowing;
    setIsFollowing(!was);
    try {
      was ? await catalogApi.unfollowArtist(Number(id)) : await catalogApi.followArtist(Number(id));
    } catch {
      setIsFollowing(was);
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

  const handlePlayTrack = (track: Track, index?: number) => {
    const queueTracks = topTracks.map(t => ({
      id: String(t.id),
      title: t.title,
      artist: t.artist.name,
      album: t.album?.title || '',
      duration: Math.floor(t.durationMs / 1000),
      coverUrl: t.coverUrl || t.album?.coverUrl || '',
      audioUrl: catalogApi.getStreamUrl(t.id),
    }));

    const trackIndex = index !== undefined ? index : topTracks.findIndex(t => t.id === track.id);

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
    if (topTracks.length > 0) {
      if (currentTrack && topTracks.some(t => String(t.id) === currentTrack.id)) {
        togglePlay();
      } else {
        handlePlayTrack(topTracks[0]);
      }
    }
  };

  const isTrackPlaying = (trackId: number) =>
    currentTrack?.id === String(trackId) && isPlaying;

  const isCurrentArtist = topTracks.some(t => String(t.id) === currentTrack?.id);

  if (loading) {
    return <div className={styles.artist}><div className={styles.loading}><Loader /></div></div>;
  }

  if (error || !artist) {
    return (
      <div className={styles.artist}>
        <button className={styles.backButton} onClick={() => navigate(-1)}><IoArrowBack /></button>
        <div className={styles.error}>{error || 'Артист не найден'}</div>
      </div>
    );
  }

  const displayedTracks = showAllTracks ? topTracks : topTracks.slice(0, 5);

  const getTrackArtists = (track: Track): string => {
    let result = track.artist.name;
    if (track.featuredArtists && track.featuredArtists.length > 0) {
      result += ', ' + track.featuredArtists.map(a => a.name).join(', ');
    }
    return result;
  };

  return (
    <div className={styles.artist}>
      {/* ===== HERO — 3 PHOTOS ===== */}
      <div className={styles.header}>
        <button className={styles.backButton} onClick={() => navigate(-1)}>
          <IoArrowBack />
        </button>

        {/* 3 фотки: боковые затемнённые, центр яркий */}
        {artist.imageUrl ? (
          <div className={styles.heroImages}>
            <div className={styles.heroSide}>
              <img src={artist.imageUrl} alt="" />
            </div>
            <div className={styles.heroCenter}>
              <img src={artist.imageUrl} alt={artist.name} />
            </div>
            <div className={styles.heroSide}>
              <img src={artist.imageUrl} alt="" />
            </div>
          </div>
        ) : (
          <div className={styles.heroPlaceholder} />
        )}
        <div className={styles.heroGradient} />

        <div className={styles.heroContent}>
          {artist.isVerified && (
            <div className={styles.verified}>
              <IoCheckmark />
              <span>Подтверждённый исполнитель</span>
            </div>
          )}
          <h1 className={styles.name}>{artist.name}</h1>
          <div className={styles.headerMeta}>
            <span className={styles.listenerCount}>
              {formatNumber(artist.monthlyListeners || 0)} слушателей
            </span>
          </div>
          {artist.bio && (
            <p className={styles.bio}>
              {artist.bio}
              <span className={styles.readMore}>Подробнее</span>
            </p>
          )}
        </div>
      </div>

      {/* ===== CONTROLS ===== */}
      <div className={styles.controls}>
        <button className={styles.playButton} onClick={handlePlayAll}>
          {isPlaying && isCurrentArtist ? <IoPause /> : <IoPlay />}
          <span>{isPlaying && isCurrentArtist ? 'Пауза' : 'Слушать'}</span>
        </button>

        <button className={styles.shuffleButton}>
          <IoShuffle />
          <span>Перемешать</span>
        </button>

        {isAuthenticated && (
          <button
            className={`${styles.followButton} ${isFollowing ? styles.following : ''}`}
            onClick={handleFollow}
          >
            {isFollowing ? <IoCheckmark /> : <IoPersonAdd />}
            <span>{isFollowing ? 'Подписка' : 'Подписаться'}</span>
          </button>
        )}

        <button className={styles.moreButton}>
          <IoEllipsisHorizontal />
        </button>
      </div>

      <div className={styles.content}>
        {/* ===== TOP TRACKS ===== */}
        {topTracks.length > 0 && (
          <section className={styles.section}>
            <div className={styles.sectionHeader}>
              <h2 className={styles.sectionTitle}>Популярные треки</h2>
              {topTracks.length > 5 && (
                <button className={styles.showAllButton}
                  onClick={() => setShowAllTracks(!showAllTracks)}>
                  {showAllTracks ? 'Скрыть' : 'Показать все'}
                </button>
              )}
            </div>

            <div className={styles.trackTableHeader}>
              <span>#</span>
              <span></span>
              <span>Название</span>
              <span>Исполнитель</span>
              <span>Альбом</span>
              <span>Время</span>
              <span></span>
            </div>

            <div className={styles.trackList}>
              {displayedTracks.map((track, index) => (
                <div
                  key={track.id}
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

                  <div className={styles.trackCover}>
                    {(track.coverUrl || track.album?.coverUrl) ? (
                      <img src={track.coverUrl || track.album?.coverUrl || ''} alt={track.title} />
                    ) : (
                      <div className={styles.trackCoverPlaceholder} />
                    )}
                  </div>

                  <div className={styles.trackTitleCell}>
                    <span className={styles.trackTitle}>
                      {track.isExplicit && <span className={styles.explicit}>E</span>}
                      {track.title}
                    </span>
                  </div>

                  {/* Кликабельный артист */}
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

                  {/* Кликабельный альбом */}
                  <div className={styles.trackAlbumCell}>
                    <span
                      className={styles.trackAlbum}
                      onClick={(e) => {
                        e.stopPropagation();
                        if (track.album?.id) navigate(`/album/${track.album.id}`);
                      }}
                    >
                      {track.album?.title || ''}
                    </span>
                  </div>

                  <div className={styles.trackDuration}>
                    {formatDuration(track.durationMs)}
                  </div>

                  {isAuthenticated ? (
                    <div className={styles.trackActions}>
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
                    </div>
                  ) : (
                    <div />
                  )}
                </div>
              ))}
            </div>

            {topTracks.length > 5 && (
              <button className={styles.showMoreButton}
                onClick={() => setShowAllTracks(!showAllTracks)}>
                {showAllTracks ? 'Скрыть' : 'Показать ещё'}
              </button>
            )}
          </section>
        )}

        {/* ===== ДИСКОГРАФИЯ ===== */}
        {albums.length > 0 && (
          <section className={styles.section}>
            <div className={styles.sectionHeader}>
              <h2 className={styles.sectionTitle}>Дискография</h2>
            </div>

            <div className={styles.cardsGrid}>
              {albums.map((album) => (
                <div
                  key={album.id}
                  className={styles.albumCard}
                  onClick={() => navigate(`/album/${album.id}`)}
                >
                  <div className={styles.albumCover}>
                    {album.coverUrl ? (
                      <img src={album.coverUrl} alt={album.title} />
                    ) : (
                      <div className={styles.albumCoverPlaceholder} />
                    )}
                    <div className={styles.albumPlayOverlay}>
                      <IoPlay />
                    </div>
                  </div>
                  <p className={styles.albumTitle}>{album.title}</p>
                  <p className={styles.albumMeta}>
                    {album.releaseDate ? new Date(album.releaseDate).getFullYear() : ''}
                    {' • '}
                    {album.albumType === 'SINGLE' ? 'Сингл' :
                     album.albumType === 'EP' ? 'EP' :
                     album.albumType === 'COMPILATION' ? 'Сборник' : 'Альбом'}
                  </p>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* ===== ОБ ИСПОЛНИТЕЛЕ ===== */}
        {artist.bio && (
          <section className={styles.section}>
            <h2 className={styles.sectionTitle}>Об исполнителе</h2>
            <div className={styles.aboutCard}>
              <div
                className={styles.aboutImage}
                style={artist.imageUrl ? { backgroundImage: `url(${artist.imageUrl})` } : undefined}
              />
              <div className={styles.aboutContent}>
                <p className={styles.aboutListeners}>
                  {formatNumber(artist.monthlyListeners || 0)} слушателей за месяц
                </p>
                <p className={styles.aboutBio}>{artist.bio}</p>
              </div>
            </div>
          </section>
        )}

        {topTracks.length === 0 && albums.length === 0 && (
          <div className={styles.error}>У этого артиста пока нет треков и альбомов</div>
        )}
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

export default Artist;