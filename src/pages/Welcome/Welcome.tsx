import { useNavigate } from 'react-router-dom';
import { authService } from '../../api/auth.api';
import styles from './Welcome.module.css';

const Welcome = () => {
  const navigate = useNavigate();

  return (
    <div className={styles.card}>
      <h1 className={styles.title}>Добро пожаловать</h1>
      <p className={styles.subtitle}>
        Войдите, чтобы получить доступ к миллионам треков
      </p>

      <div className={styles.buttons}>
        <button className={styles.loginBtn} onClick={() => authService.login()}>
          Войти
        </button>
        <button className={styles.registerBtn} onClick={() => navigate('/register')}>
          Зарегистрироваться
        </button>
      </div>
    </div>
  );
};

export default Welcome;
