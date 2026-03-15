import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { IoPlay, IoPause, IoChevronBack, IoChevronForward } from 'react-icons/io5';
import { Loader } from '../../components/UI';
import { useAuth } from '../../context/AuthContext';
import { usePlayerStore } from '../../store/PlayerStore';
import { catalogApi } from '../../api/catalog.api';
import type { Track, Album, Artist } from '../../types/catalog.types';
import styles from './Home.module.css';

const Home = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [newReleases, setNewReleases] = useState<Album[]>([]);
  const [popularArtists, setPopularArtists] = useState<Artist[]>([]);
  const [topTracks, setTopTracks] = useState<Track[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 6) return 'Доброй ночи';
    if (hour < 12) return 'Доброе утро';
    if (hour < 18) return 'Добрый день';
    return 'Добрый вечер';
  };

  useEffect(() => {
    const loadData = async () => {
      try {
        setIsLoading(true);
        const [tracks, albums, artists] = await Promise.allSettled([
          catalogApi.getTopTracks(),
          catalogApi.getNewReleases(),
          catalogApi.getPopularArtists(),
        ]);
        if (tracks.status === 'fulfilled') setTopTracks(tracks.value);
        if (albums.status === 'fulfilled') setNewReleases(albums.value);
        if (artists.status === 'fulfilled') setPopularArtists(artists.value);
      } catch (err) {
        console.error('Failed to load:', err);
        setError('Не удалось загрузить данные');
      } finally {
        setIsLoading(false);
      }
    };
    loadData();
  }, []);

  if (isLoading) {
    return <div className={styles.loading}><Loader /></div>;
  }

  if (error) {
    return (
      <div className={styles.error}>
        <p>{error}</p>
        <button onClick={() => window.location.reload()}>Повторить</button>
      </div>
    );
  }

  // Проверяем есть ли вообще данные
  const hasAnyData = newReleases.length > 0 || topTracks.length > 0 || popularArtists.length > 0;

  return (
    <div className={styles.home}>
      {/* Hero */}
      <section className={styles.hero}>
        <div className={styles.heroGradient} />
        <div className={styles.heroContent}>
          <span className={styles.heroLabel}>
            {getGreeting()}{user?.name ? `, ${user.name}` : ''}
          </span>
          <h1 className={styles.heroTitle}>Моя волна</h1>
          <p className={styles.heroDescription}>
            Музыка, подобранная специально для вас
          </p>
          {topTracks.length > 0 && (
            <button
              className={styles.heroPlayBtn}
              onClick={() => {
                const first = topTracks[0];
                const { setTrack } = usePlayerStore.getState();
                setTrack({
                  id: String(first.id),
                  title: first.title,
                  artist: first.artist.name,
                  album: first.album?.title || '',
                  duration: Math.floor(first.durationMs / 1000),
                  coverUrl: first.coverUrl || first.album?.coverUrl || '',
                  audioUrl: catalogApi.getStreamUrl(first.id),
                });
              }}
            >
              <IoPlay />
              <span>Слушать</span>
            </button>
          )}
        </div>
      </section>

      {/* Если база пустая */}
      {!hasAnyData && (
        <div className={styles.emptyState}>
          <h2>Каталог пуст</h2>
          <p>Загрузите музыку через панель администратора</p>
        </div>
      )}

      {/* Новые релизы — только если есть */}
      {newReleases.length > 0 && (
        <ScrollSection title="Новые релизы">
          {newReleases.map((album) => (
            <AlbumCard
              key={album.id}
              album={album}
              onClick={() => navigate(`/album/${album.id}`)}
            />
          ))}
        </ScrollSection>
      )}

      {/* Хиты — только если есть */}
      {topTracks.length > 0 && (
        <section className={styles.section}>
          <div className={styles.sectionHeader}>
            <h2 className={styles.sectionTitle}>Хиты</h2>
          </div>
          <div className={styles.tracksGrid}>
            {topTracks.map((track) => (
              <TrackRow key={track.id} track={track} />
            ))}
          </div>
        </section>
      )}

      {/* Популярные исполнители — только если есть */}
      {popularArtists.length > 0 && (
        <ScrollSection title="Популярные исполнители">
          {popularArtists.map((artist) => (
            <ArtistCard
              key={artist.id}
              artist={artist}
              onClick={() => navigate(`/artist/${artist.id}`)}
            />
          ))}
        </ScrollSection>
      )}
    </div>
  );
};

/* ==================== ScrollSection ==================== */

interface ScrollSectionProps {
  title: string;
  children: React.ReactNode;
}

const ScrollSection = ({ title, children }: ScrollSectionProps) => {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);

  const checkScroll = () => {
    if (!scrollRef.current) return;
    const { scrollLeft, scrollWidth, clientWidth } = scrollRef.current;
    setCanScrollLeft(scrollLeft > 0);
    setCanScrollRight(scrollLeft + clientWidth < scrollWidth - 10);
  };

  const scroll = (direction: 'left' | 'right') => {
    if (!scrollRef.current) return;
    const amount = scrollRef.current.clientWidth * 0.8;
    scrollRef.current.scrollBy({
      left: direction === 'left' ? -amount : amount,
      behavior: 'smooth',
    });
  };

  useEffect(() => {
    const el = scrollRef.current;
    if (el) {
      checkScroll();
      el.addEventListener('scroll', checkScroll);
      return () => el.removeEventListener('scroll', checkScroll);
    }
  }, [children]);

  return (
    <section className={styles.section}>
      <div className={styles.sectionHeader}>
        <h2 className={styles.sectionTitle}>{title}</h2>
        <div className={styles.sectionControls}>
          {canScrollLeft && (
            <button className={styles.scrollBtn} onClick={() => scroll('left')}>
              <IoChevronBack />
            </button>
          )}
          {canScrollRight && (
            <button className={styles.scrollBtn} onClick={() => scroll('right')}>
              <IoChevronForward />
            </button>
          )}
        </div>
      </div>
      <div className={styles.scrollRow} ref={scrollRef}>
        {children}
      </div>
    </section>
  );
};

/* ==================== AlbumCard ==================== */

interface AlbumCardProps {
  album: Album;
  onClick: () => void;
}

const AlbumCard = ({ album, onClick }: AlbumCardProps) => (
  <div className={styles.card} onClick={onClick}>
    <div className={styles.cardCover}>
      {album.coverUrl ? (
        <img
          src={album.coverUrl}
          alt={album.title}
          onError={(e) => {
            (e.target as HTMLImageElement).src = '/default-cover.png';
          }}
        />
      ) : (
        <div className={styles.cardCoverPlaceholder} />
      )}
      <div className={styles.cardOverlay}>
        <button className={styles.cardPlayBtn}>
          <IoPlay />
        </button>
      </div>
    </div>
    <h3 className={styles.cardTitle}>{album.title}</h3>
    <p className={styles.cardSubtitle}>{album.artist?.name || 'Неизвестный артист'}</p>
  </div>
);

/* ==================== ArtistCard ==================== */

interface ArtistCardProps {
  artist: Artist;
  onClick: () => void;
}

const ArtistCard = ({ artist, onClick }: ArtistCardProps) => (
  <div className={styles.card} onClick={onClick}>
    <div className={`${styles.cardCover} ${styles.round}`}>
      {artist.imageUrl ? (
        <img
          src={artist.imageUrl}
          alt={artist.name}
          onError={(e) => {
            (e.target as HTMLImageElement).src = '/default-artist.png';
          }}
        />
      ) : (
        <div className={styles.cardCoverPlaceholder} />
      )}
      <div className={styles.cardOverlay}>
        <button className={styles.cardPlayBtn}>
          <IoPlay />
        </button>
      </div>
    </div>
    <h3 className={styles.cardTitle}>{artist.name}</h3>
    <p className={styles.cardSubtitle}>Исполнитель</p>
  </div>
);

/* ==================== TrackRow ==================== */

interface TrackRowProps {
  track: Track;
}

const TrackRow = ({ track }: TrackRowProps) => {
  const { currentTrack, isPlaying, setTrack, togglePlay } = usePlayerStore();
  const isThisPlaying = currentTrack?.id === String(track.id) && isPlaying;

  const handlePlay = () => {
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

  return (
    <div className={styles.trackRow} onClick={handlePlay}>
      <div className={styles.trackLeft}>
        <div className={styles.trackCover}>
          {(track.coverUrl || track.album?.coverUrl) ? (
            <img
              src={track.coverUrl || track.album?.coverUrl || ''}
              alt={track.title}
              onError={(e) => {
                (e.target as HTMLImageElement).src = '/default-cover.png';
              }}
            />
          ) : (
            <div className={styles.trackCoverPlaceholder} />
          )}
        </div>
        <div className={styles.trackInfo}>
          <span className={`${styles.trackName} ${isThisPlaying ? styles.trackNamePlaying : ''}`}>
            {track.title}
          </span>
          <span className={styles.trackArtist}>{track.artist.name}</span>
        </div>
      </div>
      <button className={styles.trackPlayBtn}>
        {isThisPlaying ? <IoPause /> : <IoPlay />}
      </button>
    </div>
  );
};

export default Home;