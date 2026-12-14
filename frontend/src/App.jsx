import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { AuthProvider, useAuth } from './features/auth/AuthContext'
import LoginPage from './features/auth/LoginPage'
import RegisterPage from './features/auth/RegisterPage'
import FeedPage from './features/feed/FeedPage'
import ExplorePage from './features/explore/ExplorePage'
import ProfilePage from './features/profile/ProfilePage'
import SavedPage from './features/saved/SavedPage'
import NotificationsPage from './features/notifications/NotificationsPage'
import SecondaryLayout from './components/SecondaryLayout'
import FollowListPage from './features/follows/FollowListPage'

function LoadingScreen() {
  return (
    <div className="auth-loading">
      <span className="brand-symbol">s.</span>
      <p>Carregando SocialHub...</p>
    </div>
  )
}

function ProtectedRoute({ children }) {
  const { user, loading } = useAuth()
  if (loading) return <LoadingScreen />
  return user ? children : <Navigate to="/login" replace />
}

function PublicOnlyRoute({ children }) {
  const { user, loading } = useAuth()
  if (loading) return <LoadingScreen />
  return user ? <Navigate to="/" replace /> : children
}

function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<PublicOnlyRoute><LoginPage /></PublicOnlyRoute>} />
      <Route path="/register" element={<PublicOnlyRoute><RegisterPage /></PublicOnlyRoute>} />

      <Route path="/" element={<ProtectedRoute><FeedPage /></ProtectedRoute>} />

      <Route element={<ProtectedRoute><SecondaryLayout /></ProtectedRoute>}>
        <Route path="/explore" element={<ExplorePage />} />
        <Route path="/profile" element={<ProfilePage />} />
        <Route path="/followers" element={<FollowListPage />} />
        <Route path="/following" element={<FollowListPage />} />
        <Route path="/saved" element={<SavedPage />} />
        <Route path="/notifications" element={<NotificationsPage />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  )
}
