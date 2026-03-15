import { IoPlay } from 'react-icons/io5';
import styles from './PlaylistCard.module.css';

interface PlaylistCardProps {
  title: string;
  description: string;
  imageUrl?: string;
  color?: string;
  onClick?: () => void;
  onPlay?: () => void;
}

const PlaylistCard = ({ 
  title, 
  description, 
  imageUrl, 
  color,
  onClick,
  onPlay
}: PlaylistCardProps) => {

  const handlePlayClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    onPlay?.();
  };

  return (
    <div className={styles.card} onClick={onClick}>
      <div className={styles.coverContainer}>
        <div 
          className={styles.cover}
          style={{ backgroundColor: color || '#333' }}
        >
          {imageUrl && <img src={imageUrl} alt={title} />}
        </div>
        <button 
          className={styles.playButton}
          onClick={handlePlayClick}
          aria-label="Play"
        >
          <IoPlay />
        </button>
      </div>
      <h3 className={styles.title}>{title}</h3>
      <p className={styles.description}>{description}</p>
    </div>
  );
};

export default PlaylistCard;
