import { useEffect, useState } from 'react'
import { useAuth } from '../auth/AuthContext'
import api from '../../services/api'
import {
  UserRound,
  Save,
  Camera,
  LockKeyhole,
  ImagePlus,
} from 'lucide-react'

export default function ProfilePage() {
  const { user, updateUser } = useAuth()

  const [profile, setProfile] = useState(null)
  const [posts, setPosts] = useState([])
  const [displayName, setDisplayName] = useState('')
  const [bio, setBio] = useState('')
  const [avatarFile, setAvatarFile] = useState(null)
  const [avatarPreview, setAvatarPreview] = useState('')
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [changingPassword, setChangingPassword] = useState(false)
  const [message, setMessage] = useState('')
  const [passwordMessage, setPasswordMessage] = useState('')

  useEffect(() => {
    async function loadProfile() {
      try {
        const response = await api.get('/auth/me/')
        const data = response.data

        setProfile(data)
        setDisplayName(data.display_name || '')
        setBio(data.bio || '')
        setAvatarPreview(data.avatar ? new URL(data.avatar, window.location.origin).href : '')

        const postsResponse = await api.get(`/posts/user/${data.username}/`)
        setPosts(postsResponse.data.results || postsResponse.data)
      } catch {
        setMessage('Não foi possível carregar o perfil.')
      } finally {
        setLoading(false)
      }
    }

    loadProfile()
  }, [])

  useEffect(() => {
    return () => {
      if (avatarPreview.startsWith('blob:')) {
        URL.revokeObjectURL(avatarPreview)
      }
    }
  }, [avatarPreview])

  function handleAvatarChange(event) {
    const file = event.target.files?.[0]
    if (!file) return

    if (!file.type.startsWith('image/')) {
      setMessage('Selecione um arquivo de imagem válido.')
      return
    }

    if (file.size > 5 * 1024 * 1024) {
      setMessage('A imagem deve ter no máximo 5 MB.')
      return
    }

    setAvatarFile(file)
    setAvatarPreview(URL.createObjectURL(file))
    setMessage('')
  }

  async function saveProfile(event) {
    event.preventDefault()
    setSaving(true)
    setMessage('')

    try {
      const formData = new FormData()
      formData.append('display_name', displayName)
      formData.append('bio', bio)

      if (avatarFile) {
        formData.append('avatar', avatarFile)
      }

      const token = localStorage.getItem('socialhub_access')

      const response = await fetch('/api/auth/me/', {
        method: 'PATCH',
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: formData,
      })

      const responseData = await response.json()

      if (!response.ok) {
        throw new Error(
          responseData?.avatar?.[0] ||
          responseData?.detail ||
          'Não foi possível atualizar o perfil.'
        )
      }

      setProfile(responseData)
      updateUser(responseData)
      setAvatarFile(null)
      setAvatarPreview(responseData.avatar ? new URL(responseData.avatar, window.location.origin).href : '')
      setMessage('Perfil atualizado com sucesso.')
    } catch (error) {
      const data = error.response?.data
      setMessage(
        error.message ||
        data?.avatar?.[0] ||
        data?.display_name?.[0] ||
        data?.bio?.[0] ||
        'Não foi possível atualizar o perfil.'
      )
    } finally {
      setSaving(false)
    }
  }

  async function changePassword(event) {
    event.preventDefault()
    setPasswordMessage('')

    if (newPassword !== confirmPassword) {
      setPasswordMessage('As novas senhas não coincidem.')
      return
    }

    if (newPassword.length < 8) {
      setPasswordMessage('A nova senha deve ter pelo menos 8 caracteres.')
      return
    }

    setChangingPassword(true)

    try {
      await api.post('/auth/password/', {
        current_password: currentPassword,
        new_password: newPassword,
      })

      setCurrentPassword('')
      setNewPassword('')
      setConfirmPassword('')
      setPasswordMessage('Senha alterada com sucesso.')
    } catch (error) {
      const data = error.response?.data
      setPasswordMessage(
        data?.current_password?.[0] ||
        data?.new_password?.[0] ||
        data?.detail ||
        'Não foi possível alterar a senha.'
      )
    } finally {
      setChangingPassword(false)
    }
  }

  if (loading) {
    return <main className="main-content"><p>Carregando perfil...</p></main>
  }

  return (
    <main className="main-content">
      <header className="feed-heading">
        <div>
          <span className="eyebrow">SUA CONTA</span>
          <h1>Meu perfil</h1>
        </div>
      </header>

      <section className="profile-panel profile-overview">
        <div className="profile-avatar profile-avatar-large">
          {avatarPreview
            ? <img src={avatarPreview} alt="Foto do perfil" />
            : <UserRound size={42} />}
        </div>

        <h2>{profile?.display_name || profile?.username}</h2>
        <p>@{profile?.username}</p>

        {profile?.bio && <p className="profile-bio">{profile.bio}</p>}

        <div className="profile-stats">
          <span><strong>{profile?.followers_count ?? 0}</strong> seguidores</span>
          <span><strong>{profile?.following_count ?? 0}</strong> seguindo</span>
        </div>
      </section>

      <section className="profile-panel">
        <div className="profile-section-heading">
          <div>
            <span className="eyebrow">PERSONALIZAÇÃO</span>
            <h2>Editar perfil</h2>
          </div>
          <Camera size={21} />
        </div>

        <form className="profile-form" onSubmit={saveProfile}>
          <label className="avatar-upload">
            <span className="avatar-upload-preview">
              {avatarPreview
                ? <img src={avatarPreview} alt="Prévia da foto" />
                : <ImagePlus size={26} />}
            </span>
            <span>
              <strong>Alterar foto de perfil</strong>
              <small>JPG, PNG ou WEBP · máximo 5 MB</small>
            </span>
            <input
              type="file"
              accept="image/*"
              onChange={handleAvatarChange}
            />
          </label>

          <label>
            Nome de exibição
            <input
              value={displayName}
              onChange={(event) => setDisplayName(event.target.value)}
              maxLength={80}
              placeholder="Como você quer ser chamado?"
            />
          </label>

          <label>
            Biografia
            <textarea
              value={bio}
              onChange={(event) => setBio(event.target.value)}
              rows={3}
              maxLength={160}
              placeholder="Conte um pouco sobre você..."
            />
            <small className="profile-character-count">{bio.length}/160</small>
          </label>

          <button className="sidebar-post-button" type="submit" disabled={saving}>
            <Save size={17} />
            {saving ? 'Salvando...' : 'Salvar alterações'}
          </button>
        </form>

        {message && <p className="feed-message">{message}</p>}
      </section>

      <section className="profile-panel">
        <div className="profile-section-heading">
          <div>
            <span className="eyebrow">SEGURANÇA</span>
            <h2>Alterar senha</h2>
          </div>
          <LockKeyhole size={21} />
        </div>

        <form className="profile-form" onSubmit={changePassword}>
          <label>
            Senha atual
            <input
              type="password"
              value={currentPassword}
              onChange={(event) => setCurrentPassword(event.target.value)}
              autoComplete="current-password"
              required
            />
          </label>

          <label>
            Nova senha
            <input
              type="password"
              value={newPassword}
              onChange={(event) => setNewPassword(event.target.value)}
              autoComplete="new-password"
              minLength={8}
              required
            />
          </label>

          <label>
            Confirmar nova senha
            <input
              type="password"
              value={confirmPassword}
              onChange={(event) => setConfirmPassword(event.target.value)}
              autoComplete="new-password"
              minLength={8}
              required
            />
          </label>

          <button className="sidebar-post-button" type="submit" disabled={changingPassword}>
            <LockKeyhole size={17} />
            {changingPassword ? 'Alterando...' : 'Atualizar senha'}
          </button>
        </form>

        {passwordMessage && (
          <p className="feed-message">{passwordMessage}</p>
        )}
      </section>

      <section className="explore-results">
        <h2>Minhas publicações</h2>

        {posts.length === 0 && (
          <p className="feed-message">Você ainda não publicou nada.</p>
        )}

        {posts.map((post) => (
          <article className="post-card" key={post.id}>
            <p className="post-content">{post.content}</p>
            {post.image && (
              <img className="post-image" src={post.image} alt="Imagem da publicação" />
            )}
            <span className="post-meta">
              {post.likes_count ?? 0} curtidas · {post.comments_count ?? 0} comentários
            </span>
          </article>
        ))}
      </section>
    </main>
  )
}
