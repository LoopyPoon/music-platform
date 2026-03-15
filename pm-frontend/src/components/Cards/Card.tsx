import { useNavigate } from 'react-router-dom';
import { IoPlay } from 'react-icons/io5';
import styles from './Card.module.css';

interface CardProps {
  id: string;
  title: string;
  subtitle?: string;
  imageUrl: string;
  type: 'album' | 'artist' | 'playlist' | 'track';
  isRound?: boolean;
  onPlay?: () => void;
}

const Card = ({ 
  id, 
  title, 
  subtitle, 
  imageUrl, 
  type, 
  isRound = false,
  onPlay 
}: CardProps) => {
  const navigate = useNavigate();

  const handleClick = () => {
    navigate(`/${type}/${id}`);
  };

  const handlePlay = (e: React.MouseEvent) => {
    e.stopPropagation();
    onPlay?.();
  };

  return (
    <div className={styles.card} onClick={handleClick}>
      <div className={`${styles.imageContainer} ${isRound ? styles.round : ''}`}>
        <img 
          src={imageUrl} 
          alt={title}
          className={styles.image}
          onError={(e) => {
            (e.target as HTMLImageElement).src = '/default-cover.png';
          }}
        />
        <button className={styles.playButton} onClick={handlePlay}>
          <IoPlay />
        </button>
      </div>
      <div className={styles.info}>
        <h3 className={styles.title}>{title}</h3>
        {subtitle && <p className={styles.subtitle}>{subtitle}</p>}
      </div>
    </div>
  );
};

export default Card;
