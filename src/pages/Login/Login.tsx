import { useEffect } from 'react';
import { authService } from '../../api/auth.api';
import { Loader } from '../../components/UI';
import styles from './Login.module.css';

const Login = () => {
  // Сразу перенаправляем на Auth Server
  useEffect(() => {
    authService.login();
  }, []);

  return (
    <div className={styles.wrapper}>
      <Loader size="lg" />
      <p className={styles.text}>Перенаправление на вход...</p>
    </div>
  );
};

export default Login;
