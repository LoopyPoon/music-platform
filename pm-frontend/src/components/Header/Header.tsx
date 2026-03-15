import { useNavigate, useLocation } from 'react-router-dom';
import { 
  IoChevronBack, 
  IoChevronForward, 
  IoSearchOutline,
  IoPersonCircleOutline,
  IoSettingsOutline,
  IoLogOutOutline
} from 'react-icons/io5';
import { useState, useRef, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import styles from './Header.module.css';

const Header = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, isAuthenticated, login, logout } = useAuth();
  const [showMenu, setShowMenu] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const menuRef = useRef<HTMLDivElement>(null);

  const isSearchPage = location.pathname === '/search';

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setShowMenu(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  // Заголовок страницы
  const getPageTitle = () => {
    switch (location.pathname) {
      case '/': return '';
      case '/search': return '';
      case '/library': return 'Моя медиатека';
      case '/settings': return 'Настройки';
      case '/profile': return 'Профиль';
      default: return '';
    }
  };

  const pageTitle = getPageTitle();

  return (
    <header className={styles.header}>
      {/* Левая часть: навигация */}
      <div className={styles.left}>
        <button className={styles.navBtn} onClick={() => navigate(-1)}>
          <IoChevronBack />
        </button>
        <button className={styles.navBtn} onClick={() => navigate(1)}>
          <IoChevronForward />
        </button>

        {pageTitle && (
          <h1 className={styles.pageTitle}>{pageTitle}</h1>
        )}
      </div>

      {/* Центр: поиск */}
      <form className={styles.searchForm} onSubmit={handleSearch}>
        <IoSearchOutline className={styles.searchIcon} />
        <input
          type="text"
          className={styles.searchInput}
          placeholder="Что хочешь послушать?"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          onFocus={() => {
            if (location.pathname !== '/search') {
              navigate('/search');
            }
          }}
        />
      </form>

      {/* Правая часть: профиль */}
      <div className={styles.right}>
        {isAuthenticated ? (
          <div className={styles.profileWrapper} ref={menuRef}>
            <button 
              className={styles.profileBtn}
              onClick={() => setShowMenu(!showMenu)}
            >
              <div className={styles.avatar}>
                {user?.name?.charAt(0).toUpperCase() || 'U'}
              </div>
              <span className={styles.userName}>
                {user?.name || 'Пользователь'}
              </span>
            </button>

            {showMenu && (
              <div className={styles.dropdown}>
                <button 
                  className={styles.dropdownItem}
                  onClick={() => { navigate('/profile'); setShowMenu(false); }}
                >
                  <IoPersonCircleOutline />
                  <span>Профиль</span>
                </button>
                <button 
                  className={styles.dropdownItem}
                  onClick={() => { navigate('/settings'); setShowMenu(false); }}
                >
                  <IoSettingsOutline />
                  <span>Настройки</span>
                </button>
                <div className={styles.dropdownDivider} />
                <button 
                  className={styles.dropdownItem}
                  onClick={() => { logout(); setShowMenu(false); }}
                >
                  <IoLogOutOutline />
                  <span>Выйти</span>
                </button>
              </div>
            )}
          </div>
        ) : (
          <div className={styles.authButtons}>
            <button className={styles.registerBtn} onClick={() => navigate('/register')}>
              Регистрация
            </button>
            <button className={styles.loginBtn} onClick={login}>
              Войти
            </button>
          </div>
        )}
      </div>
    </header>
  );
};

export default Header;
