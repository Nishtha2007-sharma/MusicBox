import { Route, Routes, useLocation } from 'react-router-dom';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import AppLayout from './components/AppLayout.jsx';
import PlayerBar from './components/PlayerBar.jsx';
import Landing from './pages/Landing.jsx';
import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';
import Home from './pages/Home.jsx';
import Search from './pages/Search.jsx';
import MoodPage from './pages/MoodPage.jsx';
import Library from './pages/Library.jsx';
import PlaylistPage from './pages/PlaylistPage.jsx';
import History from './pages/History.jsx';
import AdminTracks from './pages/admin/AdminTracks.jsx';
import TrackForm from './pages/admin/TrackForm.jsx';
import NotFound from './pages/NotFound.jsx';

export default function App() {
  const { pathname } = useLocation();
  const hidePlayer = pathname === '/login' || pathname === '/register';

  return (
    <>
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* Protected: any logged-in user */}
        <Route element={<ProtectedRoute />}>
          <Route element={<AppLayout />}>
            <Route path="/home" element={<Home />} />
            <Route path="/search" element={<Search />} />
            <Route path="/mood/:slug" element={<MoodPage />} />
            <Route path="/library" element={<Library />} />
            <Route path="/playlists/:id" element={<PlaylistPage />} />
            <Route path="/history" element={<History />} />

            {/* Protected: admin role only */}
            <Route element={<ProtectedRoute role="admin" />}>
              <Route path="/admin/tracks" element={<AdminTracks />} />
              <Route path="/admin/tracks/new" element={<TrackForm />} />
              <Route path="/admin/tracks/:id/edit" element={<TrackForm />} />
            </Route>
          </Route>
        </Route>

        <Route path="*" element={<NotFound />} />
      </Routes>
      {!hidePlayer && <PlayerBar />}
    </>
  );
}
