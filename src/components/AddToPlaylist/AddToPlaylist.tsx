import { useState, useEffect } from 'react';
import { IoClose, IoAdd } from 'react-icons/io5';
import { catalogApi } from '../../api/catalog.api';
import styles from './AddToPlaylist.module.css';

interface PlaylistShort {
  id: number;
  title: string;
  tracksCount: number;
  coverUrl?: string | null;
}

interface AddToPlaylistProps {
  trackId: number;
  onClose: () => void;
}

const AddToPlaylist = ({ trackId, onClose }: AddToPlaylistProps) => {
  const [playlists, setPlaylists] = useState<PlaylistShort[]>([]);
  const [loading, setLoading] = useState(true);
  const [newTitle, setNewTitle] = useState('');
  const [creating, setCreating] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    loadPlaylists();
  }, []);

  const loadPlaylists = async () => {
    try {
      setLoading(true);
      const data = await catalogApi.getMyPlaylists();
      setPlaylists(data);
    } catch (err) {
      console.error('Failed to load playlists:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleAddToPlaylist = async (playlistId: number) => {
    try {
      await catalogApi.addTrackToPlaylist(playlistId, trackId);
      setMessage('Трек добавлен!');
      setTimeout(() => onClose(), 1000);
    } catch (err: any) {
      const msg = err?.message || 'Ошибка добавления';
      if (msg.includes('already in playlist') || msg.includes('Already')) {
        setMessage('Трек уже в этом плейлисте');
      } else {
        setMessage(msg);
      }
      setTimeout(() => setMessage(''), 3000);
    }
  };

  const handleCreateAndAdd = async () => {
    if (!newTitle.trim()) return;
    try {
      setCreating(true);
      const playlist = await catalogApi.createPlaylist(newTitle.trim());
      await catalogApi.addTrackToPlaylist(playlist.id, trackId);
      setMessage('Плейлист создан и трек добавлен!');
      setTimeout(() => onClose(), 1000);
    } catch (err: any) {
      setMessage(err?.message || 'Ошибка создания');
    } finally {
      setCreating(false);
    }
  };

  return (
    <div className={styles.overlay} onClick={onClose}>
      <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
        <div className={styles.header}>
          <h3>Добавить в плейлист</h3>
          <button className={styles.closeBtn} onClick={onClose}>
            <IoClose />
          </button>
        </div>

        {message && <div className={styles.message}>{message}</div>}

        <div className={styles.createNew}>
          <input
            type="text"
            placeholder="Новый плейлист..."
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleCreateAndAdd()}
            className={styles.input}
          />
          <button
            className={styles.createBtn}
            onClick={handleCreateAndAdd}
            disabled={creating || !newTitle.trim()}
          >
            <IoAdd />
          </button>
        </div>

        <div className={styles.list}>
          {loading ? (
            <p className={styles.loadingText}>Загрузка...</p>
          ) : playlists.length === 0 ? (
            <p className={styles.emptyText}>У вас нет плейлистов</p>
          ) : (
            playlists.map((pl) => (
              <div
                key={pl.id}
                className={styles.playlistItem}
                onClick={() => handleAddToPlaylist(pl.id)}
              >
                <div className={styles.playlistCover}>
                  {pl.coverUrl ? (
                    <img src={pl.coverUrl} alt={pl.title} />
                  ) : (
                    <div className={styles.coverPlaceholder}>♫</div>
                  )}
                </div>
                <div className={styles.playlistInfo}>
                  <span className={styles.playlistTitle}>{pl.title}</span>
                  <span className={styles.playlistCount}>{pl.tracksCount} треков</span>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default AddToPlaylist;