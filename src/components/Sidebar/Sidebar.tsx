import { useState, useEffect } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { 
  IoHomeOutline, 
  IoHome,
  IoSearchOutline, 
  IoSearch,
  IoLibraryOutline,
  IoLibrary,
  IoAddOutline,
  IoHeartOutline
} from 'react-icons/io5';
import { useAuth } from '../../context/AuthContext';
import { catalogApi } from '../../api/catalog.api';
import type { Playlist } from '../../types/catalog.types';
import styles from './Sidebar.module.css';

const Sidebar = () => {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const [playlists, setPlaylists] = useState<Playlist[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    const loadPlaylists = async () => {
      if (!isAuthenticated) {
        setPlaylists([]);
        return;
      }

      try {
        setIsLoading(true);
        const userPlaylists = await catalogApi.getMyPlaylists();
        setPlaylists(userPlaylists);
      } catch (err) {
        console.error('Failed to load playlists:', err);
        setPlaylists([]);
      } finally {
        setIsLoading(false);
      }
    };

    loadPlaylists();
  }, [isAuthenticated]);

  const handleCreatePlaylist = async () => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }

    try {
      const newPlaylist = await catalogApi.createPlaylist(
        `Мой плейлист #${playlists.length + 1}`
      );
      setPlaylists(prev => [newPlaylist, ...prev]);
      navigate(`/playlist/${newPlaylist.id}`);
    } catch (err) {
      console.error('Failed to create playlist:', err);
    }
  };

  return (
    <aside className={styles.sidebar}>
      {/* Лого */}
      <div className={styles.logo}>
        <svg viewBox="0 0 24 24" className={styles.logoIcon}>
          <circle cx="12" cy="12" r="10" fill="currentColor"/>
          <polygon points="10,8 16,12 10,16" fill="#000"/>
        </svg>
      </div>

      {/* Навигация */}
      <nav className={styles.nav}>
        <NavLink 
          to="/" 
          className={({ isActive }) => `${styles.navItem} ${isActive ? styles.active : ''}`}
        >
          {({ isActive }) => (
            <>
              {isActive ? <IoHome /> : <IoHomeOutline />}
              <span>Главная</span>
            </>
          )}
        </NavLink>
        
        <NavLink 
          to="/search" 
          className={({ isActive }) => `${styles.navItem} ${isActive ? styles.active : ''}`}
        >
          {({ isActive }) => (
            <>
              {isActive ? <IoSearch /> : <IoSearchOutline />}
              <span>Поиск</span>
            </>
          )}
        </NavLink>
      </nav>

      {/* Библиотека */}
      <div className={styles.library}>
        <div className={styles.libraryHeader}>
          <NavLink 
            to="/library" 
            className={({ isActive }) => `${styles.libraryTitle} ${isActive ? styles.active : ''}`}
          >
            {({ isActive }) => (
              <>
                {isActive ? <IoLibrary /> : <IoLibraryOutline />}
                <span>Моя медиатека</span>
              </>
            )}
          </NavLink>
          <button 
            className={styles.addButton}
            onClick={handleCreatePlaylist}
            title="Создать плейлист"
          >
            <IoAddOutline />
          </button>
        </div>

        <div className={styles.libraryContent}>
          {!isAuthenticated ? (
            <div className={styles.loginPrompt}>
              <p>Войдите, чтобы создавать плейлисты и сохранять музыку</p>
              <button onClick={() => navigate('/login')}>Войти</button>
            </div>
          ) : isLoading ? (
            <div className={styles.loadingPlaylists}>
              <span>Загрузка...</span>
            </div>
          ) : playlists.length === 0 ? (
            <div className={styles.emptyLibrary}>
              <p>Ваша библиотека пуста</p>
              <button onClick={handleCreatePlaylist}>
                Создать первый плейлист
              </button>
            </div>
          ) : (
            <div className={styles.playlists}>
              {/* Любимые треки всегда сверху если авторизован */}
              <div 
                className={styles.playlistItem}
                onClick={() => navigate('/collection/tracks')}
              >
                <div className={styles.likedSongsIcon}>
                  <IoHeartOutline />
                </div>
                <div className={styles.playlistInfo}>
                  <span className={styles.playlistName}>Любимые треки</span>
                  <span className={styles.playlistMeta}>Плейлист</span>
                </div>
              </div>

              {/* Плейлисты пользователя */}
              {playlists.map((playlist) => (
                <div 
                  key={playlist.id}
                  className={styles.playlistItem}
                  onClick={() => navigate(`/playlist/${playlist.id}`)}
                >
                  <img 
                    src={playlist.coverUrl || '/default-playlist.png'} 
                    alt={playlist.title}
                    className={styles.playlistCover}
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = '/default-playlist.png';
                    }}
                  />
                  <div className={styles.playlistInfo}>
                    <span className={styles.playlistName}>{playlist.title}</span>
                    <span className={styles.playlistMeta}>
                      Плейлист • {playlist.tracksCount || 0} треков
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
