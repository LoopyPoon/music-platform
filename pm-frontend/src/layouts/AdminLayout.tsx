import { NavLink, Outlet, Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Loader } from '../components/UI';
import {
  IoMusicalNotes,
  IoCloudUpload,
  IoPeople,
  IoDisc,
  IoList,
  IoArrowBack,
  IoHome,
} from 'react-icons/io5';
import styles from './AdminLayout.module.css';

const AdminLayout = () => {
  const { isAuthenticated, isLoading, isAdmin } = useAuth();

  if (isLoading) {
    return (
      <div className={styles.loading}>
        <Loader size="lg" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/welcome" replace />;
  }

  if (!isAdmin) {
    return <Navigate to="/" replace />;
  }

  return (
    <div className={styles.layout}>
      <aside className={styles.sidebar}>
        <div className={styles.logo}>
          <IoMusicalNotes />
          <span>Admin Panel</span>
        </div>

        <nav className={styles.nav}>
          <NavLink to="/admin" end className={({ isActive }) =>
            `${styles.navItem} ${isActive ? styles.active : ''}`}>
            <IoHome />
            <span>Обзор</span>
          </NavLink>

          <NavLink to="/admin/upload" className={({ isActive }) =>
            `${styles.navItem} ${isActive ? styles.active : ''}`}>
            <IoCloudUpload />
            <span>Загрузка треков</span>
          </NavLink>

          <NavLink to="/admin/artists" className={({ isActive }) =>
            `${styles.navItem} ${isActive ? styles.active : ''}`}>
            <IoPeople />
            <span>Артисты</span>
          </NavLink>

          <NavLink to="/admin/albums" className={({ isActive }) =>
            `${styles.navItem} ${isActive ? styles.active : ''}`}>
            <IoDisc />
            <span>Альбомы</span>
          </NavLink>

          <NavLink to="/admin/tracks" className={({ isActive }) =>
            `${styles.navItem} ${isActive ? styles.active : ''}`}>
            <IoList />
            <span>Все треки</span>
          </NavLink>
        </nav>

        <NavLink to="/" className={styles.backLink}>
          <IoArrowBack />
          <span>Вернуться</span>
        </NavLink>
      </aside>

      <main className={styles.main}>
        <Outlet />
      </main>
    </div>
  );
};

export default AdminLayout;
