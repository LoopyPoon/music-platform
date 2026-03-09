import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  IoHeart,
  IoMusicalNotes,
  IoPersonOutline,
  IoDiscOutline,
  IoPlay,
  IoGrid,
  IoList,
  IoSearch,
  IoAdd
} from 'react-icons/io5';
import Header from '../../components/Header/Header';
import { useAuth } from '../../context/AuthContext';
import catalogApi from '../../api/catalog.api';
import styles from './Library.module.css';

type LibraryItemType = 'playlist' | 'album' | 'artist' | 'liked';
type ViewMode = 'list' | 'grid';

interface LibraryItem {
  id: string;
  name: string;
  type: LibraryItemType;
  meta?: string;
  imageUrl?: string;
  gradient?: string;
  isLiked?: boolean;
  pinned?: boolean;
}

const filterOptions = [
  { id: 'all', label: 'Все' },
  { id: 'playlist', label: 'Плейлисты' },
  { id: 'artist', label: 'Исполнители' },
];

const Library = () => {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const [activeFilter, setActiveFilter] = useState('all');
  const [viewMode, setViewMode] = useState<ViewMode>('list');
  const [searchQuery, setSearchQuery] = useState('');
  const [showSearch, setShowSearch] = useState(false);
  const [libraryItems, setLibraryItems] = useState<LibraryItem[]>([]);
  const [loading, setLoading] = useState(true);

  // Загружаем реальные данные из API
  useEffect(() => {
    if (!isAuthenticated) {
      setLoading(false);
      return;
    }

    const loadLibrary = async () => {
      setLoading(true);
      const items: LibraryItem[] = [];

      try {
        // 1. Любимые треки — всегда первый элемент
        const likedTracks = await catalogApi.getLikedTracks();
        items.push({
          id: 'liked',
          name: 'Любимые треки',
          type: 'liked',
          meta: `${likedTracks.length} треков`,
          gradient: 'linear-gradient(135deg, #450af5, #8e8ee5)',
          isLiked: true,
          pinned: true,
        });
      } catch {
        // Если нет лайков — всё равно показываем пустой раздел
        items.push({
          id: 'liked',
          name: 'Любимые треки',
          type: 'liked',
          meta: '0 треков',
          gradient: 'linear-gradient(135deg, #450af5, #8e8ee5)',
          isLiked: true,
          pinned: true,
        });
      }

      try {
        // 2. Плейлисты пользователя
        const playlists = await catalogApi.getMyPlaylists();
        playlists.forEach(p => {
          items.push({
            id: `playlist-${p.id}`,
            name: p.title,
            type: 'playlist',
            meta: `${p.tracksCount || 0} треков`,
            imageUrl: p.coverUrl || undefined,
          });
        });
      } catch { /* ignore */ }

      try {
        // 3. Подписки на артистов
        const artists = await catalogApi.getFollowedArtists();
        artists.forEach(a => {
          items.push({
            id: `artist-${a.id}`,
            name: a.name,
            type: 'artist',
            meta: 'Исполнитель',
            imageUrl: a.imageUrl || undefined,
          });
        });
      } catch { /* ignore */ }

      setLibraryItems(items);
      setLoading(false);
    };

    loadLibrary();
  }, [isAuthenticated]);

  const filteredItems = libraryItems.filter(item => {
    const matchesFilter =
      activeFilter === 'all' ||
      item.type === activeFilter ||
      (activeFilter === 'playlist' && item.type === 'liked');
    const matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  const sortedItems = [...filteredItems].sort((a, b) => {
    if (a.pinned && !b.pinned) return -1;
    if (!a.pinned && b.pinned) return 1;
    return 0;
  });

  const handleItemClick = (item: LibraryItem) => {
    const realId = item.id.split('-').pop();
    switch (item.type) {
      case 'liked':
        navigate('/library/liked');
        break;
      case 'playlist':
        navigate(`/playlist/${realId}`);
        break;
      case 'artist':
        navigate(`/artist/${realId}`);
        break;
    }
  };

  const getIcon = (item: LibraryItem) => {
    if (item.isLiked) return <IoHeart />;
    switch (item.type) {
      case 'artist':
        return <IoPersonOutline />;
      case 'album':
        return <IoDiscOutline />;
      default:
        return <IoMusicalNotes />;
    }
  };

  const handleCreatePlaylist = async () => {
    if (!isAuthenticated) return;
    try {
      const playlist = await catalogApi.createPlaylist('Новый плейлист');
      navigate(`/playlist/${playlist.id}`);
    } catch (e) {
      console.error('Failed to create playlist', e);
    }
  };

  if (!isAuthenticated) {
    return (
      <div className={styles.library}>
        <Header />
        <div className={styles.content}>
          <div className={styles.empty}>
            <IoMusicalNotes className={styles.emptyIcon} />
            <p>Войдите, чтобы увидеть медиатеку</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.library}>
      <Header />

      <div className={styles.content}>
        <div className={styles.header}>
          <h1 className={styles.title}>Моя медиатека</h1>
          <div className={styles.actions}>
            <button
              className={styles.actionButton}
              onClick={() => setShowSearch(!showSearch)}
              title="Поиск"
            >
              <IoSearch />
            </button>
            <button
              className={styles.actionButton}
              onClick={handleCreatePlaylist}
              title="Создать плейлист"
            >
              <IoAdd />
            </button>
          </div>
        </div>

        {showSearch && (
          <div className={styles.searchContainer}>
            <IoSearch className={styles.searchIcon} />
            <input
              type="text"
              className={styles.searchInput}
              placeholder="Поиск в медиатеке"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              autoFocus
            />
          </div>
        )}

        <div className={styles.toolbar}>
          <div className={styles.filters}>
            {filterOptions.map((filter) => (
              <button
                key={filter.id}
                className={`${styles.filterButton} ${activeFilter === filter.id ? styles.filterButtonActive : ''}`}
                onClick={() => setActiveFilter(filter.id)}
              >
                {filter.label}
              </button>
            ))}
          </div>
          <div className={styles.viewToggle}>
            <button
              className={`${styles.viewButton} ${viewMode === 'list' ? styles.viewButtonActive : ''}`}
              onClick={() => setViewMode('list')}
              title="Список"
            >
              <IoList />
            </button>
            <button
              className={`${styles.viewButton} ${viewMode === 'grid' ? styles.viewButtonActive : ''}`}
              onClick={() => setViewMode('grid')}
              title="Сетка"
            >
              <IoGrid />
            </button>
          </div>
        </div>

        {loading ? (
          <div className={styles.empty}>
            <p>Загрузка...</p>
          </div>
        ) : sortedItems.length === 0 ? (
          <div className={styles.empty}>
            <IoMusicalNotes className={styles.emptyIcon} />
            <p>Ничего не найдено</p>
          </div>
        ) : viewMode === 'list' ? (
          <div className={styles.list}>
            {sortedItems.map((item) => (
              <div
                key={item.id}
                className={styles.listItem}
                onClick={() => handleItemClick(item)}
              >
                <div
                  className={`${styles.itemCover} ${item.type === 'artist' ? styles.artistCover : ''}`}
                  style={item.gradient ? { background: item.gradient } : undefined}
                >
                  {item.imageUrl ? (
                    <img src={item.imageUrl} alt={item.name} />
                  ) : (
                    getIcon(item)
                  )}
                </div>
                <div className={styles.itemInfo}>
                  <span className={styles.itemName}>
                    {item.pinned && <span className={styles.pinnedBadge}>📌</span>}
                    {item.name}
                  </span>
                  <span className={styles.itemMeta}>
                    {item.type === 'playlist' && '📁 Плейлист'}
                    {item.type === 'liked' && '💜 Плейлист'}
                    {item.type === 'artist' && '👤 Исполнитель'}
                    {item.meta && ` • ${item.meta}`}
                  </span>
                </div>
                <button
                  className={styles.playButton}
                  onClick={(e) => {
                    e.stopPropagation();
                  }}
                >
                  <IoPlay />
                </button>
              </div>
            ))}
          </div>
        ) : (
          <div className={styles.grid}>
            {sortedItems.map((item) => (
              <div
                key={item.id}
                className={styles.gridItem}
                onClick={() => handleItemClick(item)}
              >
                <div className={styles.gridCoverContainer}>
                  <div
                    className={`${styles.gridCover} ${item.type === 'artist' ? styles.artistCover : ''}`}
                    style={item.gradient ? { background: item.gradient } : undefined}
                  >
                    {item.imageUrl ? (
                      <img src={item.imageUrl} alt={item.name} />
                    ) : (
                      getIcon(item)
                    )}
                  </div>
                  <button className={styles.gridPlayButton}>
                    <IoPlay />
                  </button>
                </div>
                <span className={styles.gridName}>{item.name}</span>
                <span className={styles.gridMeta}>{item.meta}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Library;