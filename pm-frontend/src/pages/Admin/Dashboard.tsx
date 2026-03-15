import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  IoCloudUpload,
  IoPeople,
  IoDisc,
  IoMusicalNotes,
} from 'react-icons/io5';
import { catalogApi } from '../../api/catalog.api';
import styles from './Dashboard.module.css';

interface Stats {
  artists: number;
  albums: number;
  tracks: number;
}

const Dashboard = () => {
  const navigate = useNavigate();
  const [stats, setStats] = useState<Stats>({ artists: 0, albums: 0, tracks: 0 });

  useEffect(() => {
    const loadStats = async () => {
      try {
        const [artists, albums, tracks] = await Promise.allSettled([
          catalogApi.getPopularArtists(),
          catalogApi.getNewReleases(),
          catalogApi.getTopTracks(),
        ]);

        setStats({
          artists: artists.status === 'fulfilled' ? artists.value.length : 0,
          albums: albums.status === 'fulfilled' ? albums.value.length : 0,
          tracks: tracks.status === 'fulfilled' ? tracks.value.length : 0,
        });
      } catch (e) {
        console.error('Failed to load stats:', e);
      }
    };

    loadStats();
  }, []);

  const cards = [
    {
      icon: <IoCloudUpload />,
      title: 'Загрузить треки',
      description: 'Загрузите MP3/WAV файлы с обложками',
      path: '/admin/upload',
      color: '#1ed760',
    },
    {
      icon: <IoPeople />,
      title: 'Артисты',
      description: `${stats.artists} артистов в каталоге`,
      path: '/admin/artists',
      color: '#4c8dff',
    },
    {
      icon: <IoDisc />,
      title: 'Альбомы',
      description: `${stats.albums} альбомов в каталоге`,
      path: '/admin/albums',
      color: '#e91e63',
    },
    {
      icon: <IoMusicalNotes />,
      title: 'Все треки',
      description: `${stats.tracks} треков в каталоге`,
      path: '/admin/tracks',
      color: '#ff9800',
    },
  ];

  return (
    <div className={styles.page}>
      <h1 className={styles.title}>Панель администратора</h1>
      <p className={styles.subtitle}>Управление контентом PoorMusic</p>

      <div className={styles.grid}>
        {cards.map(card => (
          <button
            key={card.path}
            className={styles.card}
            onClick={() => navigate(card.path)}
          >
            <div className={styles.cardIcon} style={{ color: card.color }}>
              {card.icon}
            </div>
            <h3 className={styles.cardTitle}>{card.title}</h3>
            <p className={styles.cardDesc}>{card.description}</p>
          </button>
        ))}
      </div>
    </div>
  );
};

export default Dashboard;