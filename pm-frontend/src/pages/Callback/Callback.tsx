import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Loader } from '../../components/UI';
import styles from './Callback.module.css';

const Callback = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { handleCallback } = useAuth();
  const [error, setError] = useState<string | null>(null);
  const [debugInfo, setDebugInfo] = useState<string>('');

  useEffect(() => {
    const processCallback = async () => {
      // Логируем все параметры
      const code = searchParams.get('code');
      const state = searchParams.get('state');
      const errorParam = searchParams.get('error');
      const errorDescription = searchParams.get('error_description');

      console.log('=== CALLBACK DEBUG ===');
      console.log('URL:', window.location.href);
      console.log('Code:', code);
      console.log('State:', state);
      console.log('Error:', errorParam);
      console.log('Error Description:', errorDescription);
      console.log('Saved State:', sessionStorage.getItem('oauth_state'));
      console.log('Saved Verifier:', sessionStorage.getItem('code_verifier'));
      console.log('======================');

      setDebugInfo(`
        Code: ${code ? code.substring(0, 20) + '...' : 'null'}
        State: ${state}
        Saved State: ${sessionStorage.getItem('oauth_state')}
        Error: ${errorParam || 'none'}
      `);

      // Проверяем на ошибки от auth server
      if (errorParam) {
        setError(errorDescription || errorParam);
        return;
      }

      // Проверяем наличие code и state
      if (!code || !state) {
        setError('Missing authorization code or state');
        return;
      }

      try {
        await handleCallback(code, state);
        console.log('Callback successful, redirecting...');
        // Небольшая задержка чтобы увидеть успех
        setTimeout(() => {
          navigate('/', { replace: true });
        }, 500);
      } catch (err: any) {
        console.error('Callback error:', err);
        setError(err.message || 'Authentication failed');
      }
    };

    processCallback();
  }, [searchParams, handleCallback, navigate]);

  if (error) {
    return (
      <div className={styles.callback}>
        <div className={styles.errorCard}>
          <h1 className={styles.errorTitle}>Ошибка авторизации</h1>
          <p className={styles.errorMessage}>{error}</p>
          
          {/* Debug info */}
          <pre className={styles.debugInfo}>{debugInfo}</pre>
          
          <button 
            className={styles.retryButton}
            onClick={() => {
              localStorage.clear();
              sessionStorage.clear();
              navigate('/login');
            }}
          >
            Попробовать снова
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.callback}>
      <Loader size="lg" />
      <p className={styles.loadingText}>Завершение авторизации...</p>
      {/* Debug info */}
      <pre className={styles.debugInfo}>{debugInfo}</pre>
    </div>
  );
};

export default Callback;
