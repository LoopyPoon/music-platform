import { IoPlay, IoHeart, IoHeartOutline, IoEllipsisHorizontal } from 'react-icons/io5';
import styles from './TrackList.module.css';

interface TrackItem {
  id: string;
  title: string;
  artist: string;
  artistId?: string;
  album?: string;
  albumId?: string;
  coverUrl: string;
  duration: number;
  isExplicit?: boolean;
  isLiked?: boolean;
}

interface TrackListProps {
  tracks: TrackItem[];
  showHeader?: boolean;
  showCover?: boolean;
  showAlbum?: boolean;
  onPlay?: (trackId: string) => void;
  onLike?: (trackId: string) => void;
}

const TrackList = ({
  tracks,
  showHeader = true,
  showCover = true,
  showAlbum = true,
  onPlay,
  onLike
}: TrackListProps) => {

  const formatDuration = (ms: number): string => {
    const minutes = Math.floor(ms / 60000);
    const seconds = Math.floor((ms % 60000) / 1000);
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  return (
    <div className={styles.trackList}>
      {showHeader && (
        <div className={styles.header}>
          <span className={styles.headerIndex}>#</span>
          <span className={styles.headerTitle}>Название</span>
          {showAlbum && <span className={styles.headerAlbum}>Альбом</span>}
          <span className={styles.headerDuration}>🕐</span>
        </div>
      )}

      <div className={styles.tracks}>
        {tracks.map((track, index) => (
          <div
            key={track.id}
            className={styles.track}
            onDoubleClick={() => onPlay?.(track.id)}
          >
            <div className={styles.trackIndex}>
              <span className={styles.index}>{index + 1}</span>
              <button
                className={styles.playButton}
                onClick={() => onPlay?.(track.id)}
              >
                <IoPlay />
              </button>
            </div>

            <div className={styles.trackInfo}>
              {showCover && (
                <img
                  src={track.coverUrl}
                  alt={track.title}
                  className={styles.cover}
                  onError={(e) => {
                    (e.target as HTMLImageElement).src = '/default-cover.png';
                  }}
                />
              )}
              <div className={styles.trackDetails}>
                <span className={styles.trackTitle}>{track.title}</span>
                <div className={styles.trackMeta}>
                  {track.isExplicit && <span className={styles.explicit}>E</span>}
                  <span className={styles.trackArtist}>{track.artist}</span>
                </div>
              </div>
            </div>

            {showAlbum && (
              <span className={styles.trackAlbum}>{track.album}</span>
            )}

            <div className={styles.trackActions}>
              <button
                className={`${styles.likeButton} ${track.isLiked ? styles.liked : ''}`}
                onClick={() => onLike?.(track.id)}
              >
                {track.isLiked ? <IoHeart /> : <IoHeartOutline />}
              </button>

              <span className={styles.duration}>{formatDuration(track.duration)}</span>

              <button className={styles.moreButton}>
                <IoEllipsisHorizontal />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default TrackList;