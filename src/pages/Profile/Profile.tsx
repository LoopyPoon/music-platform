import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  IoPersonCircle,
  IoSettingsOutline,
  IoLogOutOutline,
  IoChevronForward,
  IoPencil,
  IoMusicalNotes,
  IoArrowBack
} from 'react-icons/io5';
import { useAuth } from '../../context/AuthContext';
import { catalogApi } from '../../api/catalog.api';
import type { Playlist, Artist } from '../../types/catalog.types';
import styles from './Profile.module.css';

const Profile = () => {
  const navigate = useNavigate();
  const { user, isAuthenticated, logout } = useAuth();

  const [activeTab, setActiveTab] = useState<'overview' | 'playlists' | 'following'>('overview');
  const [playlists, setPlaylists] = useState<Playlist[]>([]);
  const [followedArtists, setFollowedArtists] = useState<Artist[]>([]);
  const [likedCount, setLikedCount] = useState(0);
  const [loading, setLoading] = useState(true);

  // Загружаем данные профиля
  useEffect(() => {
    if (!isAuthenticated) return;

    const loadProfile = async () => {
      setLoading(true);
      try {
        const [playlistsData, artistsData, likedData] = await Promise.allSettled([
          catalogApi.getMyPlaylists(),
          catalogApi.getFollowedArtists(),
          catalogApi.getLikedTracks(),
        ]);

        if (playlistsData.status === 'fulfilled') setPlaylists(playlistsData.value);
        if (artistsData.status === 'fulfilled') setFollowedArtists(artistsData.value);
        if (likedData.status === 'fulfilled') setLikedCount(likedData.value.length);
      } catch (e) {
        console.error('Failed to load profile data:', e);
      } finally {
        setLoading(false);
      }
    };

    loadProfile();
  }, [isAuthenticated]);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  if (!isAuthenticated || !user) {
    return (
      <div className={styles.profile}>
        <div className={styles.content}>
          <div className={styles.emptyText}>
            <p>Войдите, чтобы увидеть профиль</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.profile}>
      {/* Шапка */}
      <div className={styles.header}>
        <button className={styles.backButton} onClick={() => navigate(-1)}>
          <IoArrowBack />
        </button>

        <div className={styles.headerContent}>
          <div className={styles.avatar}>
            <IoPersonCircle />
          </div>

          <div className={styles.userInfo}>
            <span className={styles.profileLabel}>Профиль</span>
            <h1 className={styles.userName}>{user.name || user.email}</h1>
            <div className={styles.userStats}>
              <span>{playlists.length} плейлистов</span>
              <span className={styles.dot}>•</span>
              <span>{followedArtists.length} подписок</span>
              <span className={styles.dot}>•</span>
              <span>{likedCount} любимых треков</span>
            </div>
          </div>
        </div>
      </div>

      {/* Действия */}
      <div className={styles.actions}>
        <button className={styles.editButton}>
          <IoPencil />
          <span>Редактировать</span>
        </button>
        <button className={styles.settingsButton} onClick={() => navigate('/settings')}>
          <IoSettingsOutline />
        </button>
        <button className={styles.logoutButton} onClick={handleLogout}>
          <IoLogOutOutline />
        </button>
      </div>

      {/* Табы */}
      <div className={styles.tabs}>
        <button
          className={`${styles.tab} ${activeTab === 'overview' ? styles.tabActive : ''}`}
          onClick={() => setActiveTab('overview')}
        >
          Обзор
        </button>
        <button
          className={`${styles.tab} ${activeTab === 'playlists' ? styles.tabActive : ''}`}
          onClick={() => setActiveTab('playlists')}
        >
          Плейлисты
        </button>
        <button
          className={`${styles.tab} ${activeTab === 'following' ? styles.tabActive : ''}`}
          onClick={() => setActiveTab('following')}
        >
          Подписки
        </button>
      </div>

      {/* Контент */}
      <div className={styles.content}>
        {loading ? (
          <div className={styles.emptyText}>Загрузка...</div>
        ) : (
          <>
            {/* ===== ОБЗОР ===== */}
            {activeTab === 'overview' && (
              <>
                {/* Статистика */}
                <section className={styles.section}>
                  <h2 className={styles.sectionTitle}>Твоя статистика</h2>
                  <div className={styles.statsGrid}>
                    <div className={styles.statCard}>
                      <span className={styles.statValue}>{likedCount}</span>
                      <span className={styles.statLabel}>Любимых треков</span>
                    </div>
                    <div className={styles.statCard}>
                      <span className={styles.statValue}>{playlists.length}</span>
                      <span className={styles.statLabel}>Плейлистов</span>
                    </div>
                    <div className={styles.statCard}>
                      <span className={styles.statValue}>{followedArtists.length}</span>
                      <span className={styles.statLabel}>Исполнителей</span>
                    </div>
                  </div>
                </section>

                {/* Подписки на артистов */}
                {followedArtists.length > 0 && (
                  <section className={styles.section}>
                    <div className={styles.sectionHeader}>
                      <h2 className={styles.sectionTitle}>Подписки</h2>
                      <button
                        className={styles.sectionLink}
                        onClick={() => setActiveTab('following')}
                      >
                        Показать всё <IoChevronForward />
                      </button>
                    </div>
                    <div className={styles.topArtistsList}>
                      {followedArtists.slice(0, 4).map((artist, index) => (
                        <div
                          key={artist.id}
                          className={styles.topArtistItem}
                          onClick={() => navigate(`/artist/${artist.id}`)}
                        >
                          <span className={styles.topArtistRank}>{index + 1}</span>
                          <div className={styles.topArtistAvatar}>
                            {artist.imageUrl && (
                              <img
                                src={artist.imageUrl}
                                alt={artist.name}
                                onError={(e) => {
                                  (e.target as HTMLImageElement).style.display = 'none';
                                }}
                              />
                            )}
                          </div>
                          <div className={styles.topArtistInfo}>
                            <span className={styles.topArtistName}>{artist.name}</span>
                            <span className={styles.topArtistPlays}>Исполнитель</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </section>
                )}

                {/* Плейлисты */}
                {playlists.length > 0 && (
                  <section className={styles.section}>
                    <div className={styles.sectionHeader}>
                      <h2 className={styles.sectionTitle}>Плейлисты</h2>
                      <button
                        className={styles.sectionLink}
                        onClick={() => setActiveTab('playlists')}
                      >
                        Показать всё <IoChevronForward />
                      </button>
                    </div>
                    <div className={styles.topArtistsList}>
                      {playlists.slice(0, 4).map((pl) => (
                        <div
                          key={pl.id}
                          className={styles.topArtistItem}
                          onClick={() => navigate(`/playlist/${pl.id}`)}
                        >
                          <div className={styles.playlistIcon}>
                            <IoMusicalNotes />
                          </div>
                          <div className={styles.topArtistInfo}>
                            <span className={styles.topArtistName}>{pl.title}</span>
                            <span className={styles.topArtistPlays}>
                              {pl.tracksCount} треков
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </section>
                )}
              </>
            )}

            {/* ===== ПЛЕЙЛИСТЫ ===== */}
            {activeTab === 'playlists' && (
              <section className={styles.section}>
                {playlists.length === 0 ? (
                  <p className={styles.emptyText}>У вас пока нет плейлистов</p>
                ) : (
                  <div className={styles.topArtistsList}>
                    {playlists.map((pl) => (
                      <div
                        key={pl.id}
                        className={styles.topArtistItem}
                        onClick={() => navigate(`/playlist/${pl.id}`)}
                      >
                        <div className={styles.playlistIcon}>
                          {pl.coverUrl ? (
                            <img
                              src={pl.coverUrl}
                              alt={pl.title}
                              onError={(e) => {
                                (e.target as HTMLImageElement).style.display = 'none';
                              }}
                            />
                          ) : (
                            <IoMusicalNotes />
                          )}
                        </div>
                        <div className={styles.topArtistInfo}>
                          <span className={styles.topArtistName}>{pl.title}</span>
                          <span className={styles.topArtistPlays}>
                            {pl.tracksCount} треков
                            {pl.description && ` • ${pl.description}`}
                          </span>
                        </div>
                        <IoChevronForward className={styles.activityArrow} />
                      </div>
                    ))}
                  </div>
                )}
              </section>
            )}

            {/* ===== ПОДПИСКИ ===== */}
            {activeTab === 'following' && (
              <section className={styles.section}>
                {followedArtists.length === 0 ? (
                  <p className={styles.emptyText}>Вы ни на кого не подписаны</p>
                ) : (
                  <div className={styles.topArtistsList}>
                    {followedArtists.map((artist) => (
                      <div
                        key={artist.id}
                        className={styles.topArtistItem}
                        onClick={() => navigate(`/artist/${artist.id}`)}
                      >
                        <div className={styles.topArtistAvatar}>
                          {artist.imageUrl && (
                            <img
                              src={artist.imageUrl}
                              alt={artist.name}
                              onError={(e) => {
                                (e.target as HTMLImageElement).style.display = 'none';
                              }}
                            />
                          )}
                        </div>
                        <div className={styles.topArtistInfo}>
                          <span className={styles.topArtistName}>{artist.name}</span>
                          <span className={styles.topArtistPlays}>Исполнитель</span>
                        </div>
                        <IoChevronForward className={styles.activityArrow} />
                      </div>
                    ))}
                  </div>
                )}
              </section>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default Profile;