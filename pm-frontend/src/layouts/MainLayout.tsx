import { Outlet } from 'react-router-dom';
import Sidebar from '../components/Sidebar/Sidebar';
import Header from '../components/Header/Header';
import Player from '../components/Player/Player';
import ProtectedRoute from '../components/ProtectedRoute/ProtectedRoute';
import styles from './MainLayout.module.css';

const MainLayout = () => {
  return (
    <ProtectedRoute>
      <div className={styles.layout}>
        <Sidebar />
        <div className={styles.mainArea}>
          <Header />
          <main className={styles.content}>
            <Outlet />
          </main>
        </div>
        <Player />
      </div>
    </ProtectedRoute>
  );
};

export default MainLayout;
