import { useNavigate } from 'react-router-dom';
import { 
  IoArrowBack, 
  IoPlay, 
  IoPause, 
  IoClose,
  IoReorderThree
} from 'react-icons/io5';
import { usePlayerStore } from '../../store/PlayerStore';
import styles from './Queue.module.css';

const formatDuration = (seconds: number): string => {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
};

const Queue = () => {
  const navigate = useNavigate();
  const { currentTrack, isPlaying, togglePlay } = usePlayerStore();

  // Моковая очередь
  const queueTracks = [
    { id: '2', title: 'SICKO MODE', artist: 'Travis Scott, Drake', duration: 312 },
    { id: '3', title: 'goosebumps', artist: 'Travis Scott', duration: 243 },
    { id: '4', title: 'Blinding Lights', artist: 'The Weeknd', duration: 200 },
    { id: '5', title: 'HUMBLE.', artist: 'Kendrick Lamar', duration: 177 },
  ];

  const recentlyPlayed = [
    { id: '10', title: 'Antidote', artist: 'Travis Scott', duration: 262 },
    { id: '11', title: 'XO Tour Llif3', artist: 'Lil Uzi Vert', duration: 183 },
  ];

  return (
    <div className={styles.queue}>
      <div className={styles.header}>
        <button className={styles.backButton} onClick={() => navigate(-1)}>
          <IoArrowBack />
        </button>
        <h1 className={styles.title}>Очередь</h1>
      </div>

      <div className={styles.content}>
        {/* Сейчас играет */}
        {currentTrack && (
          <section className={styles.section}>
            <h2 className={styles.sectionTitle}>Сейчас играет</h2>
            <div className={styles.currentTrack}>
              <div className={styles.trackCover}>
                {currentTrack.coverUrl ? (
                  <img src={currentTrack.coverUrl} alt={currentTrack.title} />
                ) : (
                  <div className={styles.coverPlaceholder} />
                )}
              </div>
              <div className={styles.trackInfo}>
                <span className={styles.trackTitle}>{currentTrack.title}</span>
                <span className={styles.trackArtist}>{currentTrack.artist}</span>
              </div>
              <button className={styles.playPauseButton} onClick={togglePlay}>
                {isPlaying ? <IoPause /> : <IoPlay />}
              </button>
            </div>
          </section>
        )}

        {/* Далее в очереди */}
        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>Далее в очереди</h2>
          {queueTracks.length === 0 ? (
            <p className={styles.emptyText}>Очередь пуста</p>
          ) : (
            <div className={styles.trackList}>
              {queueTracks.map((track, index) => (
                <div key={track.id} className={styles.trackRow}>
                  <div className={styles.dragHandle}>
                    <IoReorderThree />
                  </div>
                  <div className={styles.trackCoverSmall}>
                    <div className={styles.coverPlaceholder} />
                  </div>
                  <div className={styles.trackInfo}>
                    <span className={styles.trackTitle}>{track.title}</span>
                    <span className={styles.trackArtist}>{track.artist}</span>
                  </div>
                  <span className={styles.trackDuration}>
                    {formatDuration(track.duration)}
                  </span>
                  <button className={styles.removeButton}>
                    <IoClose />
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Недавно проигранные */}
        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>Недавно проигранные</h2>
          <div className={styles.trackList}>
            {recentlyPlayed.map((track) => (
              <div key={track.id} className={`${styles.trackRow} ${styles.played}`}>
                <div className={styles.trackCoverSmall}>
                  <div className={styles.coverPlaceholder} />
                </div>
                <div className={styles.trackInfo}>
                  <span className={styles.trackTitle}>{track.title}</span>
                  <span className={styles.trackArtist}>{track.artist}</span>
                </div>
                <span className={styles.trackDuration}>
                  {formatDuration(track.duration)}
                </span>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
};

export default Queue;
