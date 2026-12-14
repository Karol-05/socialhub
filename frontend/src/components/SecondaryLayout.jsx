import { Outlet, useNavigate } from 'react-router-dom'
import { Home, Search, Bell, Bookmark, UserRound } from 'lucide-react'
import Sidebar from './Sidebar'
import { useAuth } from '../features/auth/AuthContext'

export default function SecondaryLayout() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  async function handleLogout() {
    await logout()
    navigate('/login')
  }

  return (
    <div className="app-shell">
      <Sidebar user={user} onLogout={handleLogout} />
      <Outlet />
      <aside className="right-sidebar" />
      <nav className="mobile-navigation">
        <a href="/"><Home /></a>
        <a href="/explore"><Search /></a>
        <a href="/notifications"><Bell /></a>
        <a href="/saved"><Bookmark /></a>
        <a href="/profile"><UserRound /></a>
      </nav>
    </div>
  )
}
