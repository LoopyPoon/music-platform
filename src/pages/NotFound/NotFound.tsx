import { useNavigate } from 'react-router-dom';
import { IoHome, IoArrowBack } from 'react-icons/io5';
import Button from '../../components/UI/Button';
import styles from './NotFound.module.css';

const NotFound = () => {
  const navigate = useNavigate();

  return (
    <div className={styles.notFound}>
      <div className={styles.content}>
        <h1 className={styles.errorCode}>404</h1>
        <h2 className={styles.title}>Страница не найдена</h2>
        <p className={styles.description}>
          К сожалению, запрашиваемая страница не существует или была перемещена.
        </p>
        <div className={styles.actions}>
          <Button 
            variant="primary" 
            size="lg"
            leftIcon={<IoHome />}
            onClick={() => navigate('/')}
          >
            На главную
          </Button>
          <Button 
            variant="outline" 
            size="lg"
            leftIcon={<IoArrowBack />}
            onClick={() => navigate(-1)}
          >
            Назад
          </Button>
        </div>
      </div>
    </div>
  );
};

export default NotFound;
