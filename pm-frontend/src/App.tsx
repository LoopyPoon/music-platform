import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { GlobalStyles } from './styles/GlobalStyles';
import { AuthProvider } from './context/AuthContext';

// Layouts
import MainLayout from './layouts/MainLayout';
import AuthLayout from './layouts/AuthLayout';
import AdminLayout from './layouts/AdminLayout';

// Pages
import Home from './pages/Home/Home';
import Search from './pages/Search/Search';
import Library from './pages/Library/Library';
import Playlist from './pages/Playlist/Playlist';
import Album from './pages/Album/Album';
import Artist from './pages/Artist/Artist';
import Profile from './pages/Profile/Profile';
import Settings from './pages/Settings/Settings';
import Queue from './pages/Queue/Queue';
import Genre from './pages/Genre/Genre';
import Login from './pages/Login/Login';
import Register from './pages/Register/Register';
import Welcome from './pages/Welcome/Welcome';
import Callback from './pages/Callback/Callback';
import NotFound from './pages/NotFound/NotFound';
import Dashboard from './pages/Admin/Dashboard';
import Upload from './pages/Admin/Upload';
import Artists from './pages/Admin/Artists';

import './styles/variables.css';

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <GlobalStyles />
        <Routes>
          {/* Auth Routes — внутри AuthLayout */}
          <Route element={<AuthLayout />}>
            <Route path="/welcome" element={<Welcome />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
          </Route>

          {/* OAuth Callback */}
          <Route path="/callback" element={<Callback />} />

          {/* Main App Routes (Protected) */}
          <Route element={<MainLayout />}>
            <Route path="/" element={<Home />} />
            <Route path="/search" element={<Search />} />
            <Route path="/library" element={<Library />} />
            <Route path="/playlist/:id" element={<Playlist />} />
            <Route path="/album/:id" element={<Album />} />
            <Route path="/artist/:id" element={<Artist />} />
            <Route path="/profile" element={<Profile />} />
            <Route path="/settings" element={<Settings />} />
            <Route path="/queue" element={<Queue />} />
            <Route path="/genre/:id" element={<Genre />} />
            <Route path="/section/:id" element={<Genre />} />
          </Route>

          <Route element={<AdminLayout />}>
            <Route path="/admin" element={<Dashboard />} />
            <Route path="/admin/upload" element={<Upload />} />
            <Route path="/admin/artists" element={<Artists />} />
          </Route>

          {/* 404 */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
