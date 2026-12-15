import { NavLink, useNavigate } from 'react-router-dom'
import {
  Home, Compass, Bell, Bookmark, UserRound,
  Settings, Plus, LogOut,
} from 'lucide-react'

export default function Sidebar({ user, onLogout }) {
  const navigate = useNavigate()

  const links = [
    { label: 'Início', path: '/', icon: Home },
    { label: 'Explorar', path: '/explore', icon: Compass },
    { label: 'Notificações', path: '/notifications', icon: Bell },
    { label: 'Salvos', path: '/saved', icon: Bookmark },
    { label: 'Perfil', path: '/profile', icon: UserRound },
  ]

  const name = user?.display_name || user?.username || 'Usuário'
  const initials = name.split(/\s+/).slice(0, 2).map((part) => part[0]).join('').toUpperCase()

  return (
    <aside className="left-sidebar">
      <NavLink className="brand" to="/">
        <span className="brand-symbol">s.</span>
        <span>SocialHub</span>
      </NavLink>

      <div className="profile-mini">
        <div className="avatar avatar-lavender">
          {user?.avatar ? (
            <img
              src={new URL(user.avatar, window.location.origin).href}
              alt="Foto do perfil"
              onError={(event) => {
                event.currentTarget.style.display = 'none'
              }}
              style={{
                width: '100%',
                height: '100%',
                objectFit: 'cover',
                borderRadius: '50%',
              }}
            />
          ) : (
            initials || 'SH'
          )}
        </div>
        <div>
          <strong>{name}</strong>
          <span>@{user?.username || 'usuario'}</span>
        </div>
      </div>

      <nav className="navigation">
        {links.map(({ label, path, icon: Icon }) => (
          <NavLink
            key={path}
            to={path}
            end={path === '/'}
            className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
          >
            <Icon size={21} />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>

      <button
        className="sidebar-post-button"
        onClick={() => navigate('/')}
      >
        <Plus size={19} />
        Nova publicação
      </button>

      <div className="sidebar-bottom">
        <NavLink className="nav-item" to="/profile">
          <Settings size={20} />
          <span>Configurações</span>
        </NavLink>
        <button className="nav-item" onClick={onLogout}>
          <LogOut size={20} />
          <span>Sair</span>
        </button>
      </div>
    </aside>
  )
}
