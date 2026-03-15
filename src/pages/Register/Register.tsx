import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { IoCheckmarkCircle, IoEye, IoEyeOff } from 'react-icons/io5';
import { authService } from '../../api/auth.api';
import styles from './Register.module.css';

const Register = () => {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    username: '',
    email: '',
    password: '',
    confirmPassword: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const updateField = (field: string, value: string) => {
    setForm(prev => ({ ...prev, [field]: value }));
    setError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (form.username.length < 3) {
      setError('Имя пользователя — минимум 3 символа');
      return;
    }
    if (form.password.length < 8) {
      setError('Пароль — минимум 8 символов');
      return;
    }
    if (form.password !== form.confirmPassword) {
      setError('Пароли не совпадают');
      return;
    }

    try {
      setIsLoading(true);
      await authService.register(form.username, form.email, form.password);
      setIsSuccess(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Ошибка регистрации');
    } finally {
      setIsLoading(false);
    }
  };

  if (isSuccess) {
    return (
      <div className={styles.card}>
        <IoCheckmarkCircle className={styles.successIcon} />
        <h1 className={styles.title}>Добро пожаловать!</h1>
        <p className={styles.subtitle}>
          Аккаунт <strong>{form.username}</strong> создан.
        </p>
        <button className={styles.submitBtn} onClick={() => authService.login()}>
          Войти в аккаунт
        </button>
      </div>
    );
  }

  return (
    <div className={styles.card}>
      <h1 className={styles.title}>Создать аккаунт</h1>
      <p className={styles.subtitle}>Слушай музыку бесплатно</p>

      <form className={styles.form} onSubmit={handleSubmit}>
        {error && <div className={styles.error}>{error}</div>}

        <div className={styles.field}>
          <label className={styles.label} htmlFor="username">Имя пользователя</label>
          <input
            id="username" type="text" className={styles.input}
            placeholder="coolmusician" value={form.username}
            onChange={e => updateField('username', e.target.value)}
            required autoComplete="username"
          />
          <span className={styles.hint}>Латинские буквы, цифры, _ и -</span>
        </div>

        <div className={styles.field}>
          <label className={styles.label} htmlFor="email">Email</label>
          <input
            id="email" type="email" className={styles.input}
            placeholder="you@example.com" value={form.email}
            onChange={e => updateField('email', e.target.value)}
            required autoComplete="email"
          />
        </div>

        <div className={styles.field}>
          <label className={styles.label} htmlFor="password">Пароль</label>
          <div className={styles.passwordWrapper}>
            <input
              id="password" type={showPassword ? 'text' : 'password'}
              className={styles.input} placeholder="Минимум 8 символов"
              value={form.password}
              onChange={e => updateField('password', e.target.value)}
              required autoComplete="new-password"
            />
            <button type="button" className={styles.eyeBtn}
              onClick={() => setShowPassword(!showPassword)} tabIndex={-1}>
              {showPassword ? <IoEyeOff /> : <IoEye />}
            </button>
          </div>
        </div>

        <div className={styles.field}>
          <label className={styles.label} htmlFor="confirmPassword">Подтвердите пароль</label>
          <input
            id="confirmPassword" type={showPassword ? 'text' : 'password'}
            className={styles.input} placeholder="Повторите пароль"
            value={form.confirmPassword}
            onChange={e => updateField('confirmPassword', e.target.value)}
            required autoComplete="new-password"
          />
        </div>

        <button type="submit" className={styles.submitBtn} disabled={isLoading}>
          {isLoading ? 'Создаём аккаунт...' : 'Зарегистрироваться'}
        </button>
      </form>

      <div className={styles.divider}><span>или</span></div>

      <div className={styles.footer}>
        <span>Уже есть аккаунт?</span>
        <button className={styles.linkBtn} onClick={() => authService.login()}>
          Войти
        </button>
      </div>
    </div>
  );
};

export default Register;
