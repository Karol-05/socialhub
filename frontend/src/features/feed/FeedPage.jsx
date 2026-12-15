import { useCallback, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Home,
  Search,
  Bell,
  Bookmark,
  UserRound,
  Settings,
  Heart,
  MessageCircle,
  MoreHorizontal,
  Image,
  Smile,
  Plus,
  Compass,
  LogOut,
} from 'lucide-react'

import api from '../../services/api'
import Sidebar from '../../components/Sidebar'
import { useAuth } from '../auth/AuthContext'

function getInitials(name = '') {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || '')
    .join('') || 'SH'
}

function formatDate(date) {
  const seconds = Math.floor((Date.now() - new Date(date).getTime()) / 1000)

  if (!Number.isFinite(seconds) || seconds < 0) return 'agora'
  if (seconds < 60) return 'agora'
  if (seconds < 3600) return `há ${Math.floor(seconds / 60)} min`
  if (seconds < 86400) return `há ${Math.floor(seconds / 3600)} h`
  if (seconds < 604800) return `há ${Math.floor(seconds / 86400)} d`

  return new Date(date).toLocaleDateString('pt-BR')
}

function Avatar({ name, image, size = '' }) {
  if (image) {
    return (
      <img
        className={`avatar ${size}`}
        src={image}
        alt={`Foto de ${name}`}
      />
    )
  }

  return (
    <div className={`avatar avatar-lavender ${size}`}>
      {getInitials(name)}
    </div>
  )
}


function PostCard({ post, onLike, liking, onSave, saving }) {
  const author = post.author || 'Usuário'
  const liked = post.is_liked
  const [commentsOpen, setCommentsOpen] = useState(false)
  const [comments, setComments] = useState([])
  const [commentText, setCommentText] = useState('')
  const [commentsLoading, setCommentsLoading] = useState(false)
  const [commentSending, setCommentSending] = useState(false)
  const [commentError, setCommentError] = useState('')

  async function loadComments() {
    setCommentsLoading(true)
    setCommentError('')
    try {
      const { data } = await api.get(`/interactions/posts/${post.id}/comments/`)
      setComments(data.results || data)
    } catch {
      setCommentError('Não foi possível carregar os comentários.')
    } finally {
      setCommentsLoading(false)
    }
  }

  async function toggleComments() {
    const opening = !commentsOpen
    setCommentsOpen(opening)
    if (opening) await loadComments()
  }

  async function publishComment(event) {
    event.preventDefault()
    if (!commentText.trim() || commentSending) return

    setCommentSending(true)
    setCommentError('')
    try {
      const { data } = await api.post(
        `/interactions/posts/${post.id}/comments/`,
        { content: commentText.trim() },
      )
      setComments((current) => [...current, data])
      setCommentText('')
    } catch {
      setCommentError('Não foi possível publicar o comentário.')
    } finally {
      setCommentSending(false)
    }
  }

  async function deleteComment(commentId) {
    try {
      await api.delete(`/interactions/comments/${commentId}/`)
      setComments((current) => current.filter((item) => item.id !== commentId))
    } catch {
      setCommentError('Não foi possível excluir o comentário.')
    }
  }

  return (
    <article className="post-card">
      <div className="post-header">
        <Avatar name={author} />
        <div className="post-author">
          <strong>{author}</strong>
          <span>
            {author.startsWith('@') ? author : `@${author}`}
            {' · '}
            {formatDate(post.created_at)}
          </span>
        </div>
        <button className="icon-button" aria-label="Mais opções">
          <MoreHorizontal size={21} />
        </button>
      </div>

      <p className="post-content">{post.content}</p>

      {post.image && (
        <img className="post-image" src={post.image} alt="Imagem da publicação" />
      )}

      <div className="post-actions">
        <button
          className={`post-action ${liked ? 'liked' : ''}`}
          onClick={() => onLike(post.id, liked)}
          disabled={liking}
          aria-label={liked ? 'Descurtir publicação' : 'Curtir publicação'}
        >
          <Heart size={19} fill={liked ? 'currentColor' : 'none'} />
          <span>{post.likes_count}</span>
        </button>

        <button className="post-action" onClick={toggleComments}>
          <MessageCircle size={19} />
          <span>{commentsOpen ? comments.length : (post.comments_count ?? 0)}</span>
        </button>

        <button
          className={`post-action ${post.is_saved ? 'saved' : ''}`}
          onClick={() => onSave(post.id, post.is_saved)}
          disabled={saving}
          aria-label={post.is_saved ? 'Remover dos salvos' : 'Salvar publicação'}
          title={post.is_saved ? 'Remover dos salvos' : 'Salvar publicação'}
        >
          <Bookmark size={19} fill={post.is_saved ? 'currentColor' : 'none'} />
        </button>
      </div>

      {commentsOpen && (
        <section className="comments-panel">
          <h3>Comentários</h3>

          {commentsLoading && <p className="feed-message">Carregando comentários...</p>}
          {commentError && <p className="feed-error" role="alert">{commentError}</p>}

          {!commentsLoading && comments.length === 0 && (
            <p className="feed-message">Ainda não há comentários. Seja o primeiro!</p>
          )}

          {comments.map((comment) => (
            <div className="comment-item" key={comment.id}>
              <div>
                <strong>@{comment.user}</strong>
                <p>{comment.content}</p>
              </div>
              <button
                className="comment-delete"
                onClick={() => deleteComment(comment.id)}
                title="Excluir comentário"
                aria-label="Excluir comentário"
              >
                ×
              </button>
            </div>
          ))}

          <form className="comment-form" onSubmit={publishComment}>
            <input
              value={commentText}
              onChange={(event) => setCommentText(event.target.value)}
              placeholder="Escreva um comentário..."
              maxLength={280}
            />
            <button type="submit" disabled={!commentText.trim() || commentSending}>
              {commentSending ? '...' : 'Enviar'}
            </button>
          </form>
        </section>
      )}
    </article>
  )
}

function RightSidebar({ onFollowChange }) {
  const [query, setQuery] = useState('')
  const [people, setPeople] = useState([])
  const [searching, setSearching] = useState(false)
  const [followLoading, setFollowLoading] = useState([])
  const [searchError, setSearchError] = useState('')

  useEffect(() => {
    let active = true

    const timer = setTimeout(async () => {
      setSearching(true)
      setSearchError('')

      try {
        const params = query.trim() ? { q: query.trim() } : {}
        const { data } = await api.get('/auth/search/', { params })

        if (active) {
          setPeople(data.results || data)
        }
      } catch {
        if (active) {
          setSearchError('Não foi possível buscar pessoas.')
        }
      } finally {
        if (active) {
          setSearching(false)
        }
      }
    }, 300)

    return () => {
      active = false
      clearTimeout(timer)
    }
  }, [query])

  async function toggleFollow(person) {
    if (followLoading.includes(person.id)) return

    setFollowLoading((current) => [...current, person.id])

    try {
      const endpoint = `/follows/${person.id}/`

      if (person.is_following) {
        await api.delete(endpoint)
      } else {
        await api.post(endpoint)
      }

      setPeople((current) =>
        current.map((item) =>
          item.id === person.id
            ? { ...item, is_following: !person.is_following }
            : item,
        ),
      )

      onFollowChange()
    } catch {
      setSearchError('Não foi possível atualizar o seguimento.')
    } finally {
      setFollowLoading((current) =>
        current.filter((id) => id !== person.id),
      )
    }
  }

  return (
    <aside className="right-sidebar">
      <div className="search-box">
        <Search size={19} />
        <input
          type="search"
          placeholder="Buscar pessoas..."
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          aria-label="Buscar pessoas"
        />
      </div>

      <section className="side-card">
        <div className="side-card-heading">
          <h3>{query.trim() ? 'Resultados da busca' : 'Pessoas para seguir'}</h3>
        </div>

        {searching && (
          <p className="empty-suggestions">Buscando pessoas...</p>
        )}

        {searchError && (
          <p className="empty-suggestions" role="alert">{searchError}</p>
        )}

        {!searching && !searchError && people.length === 0 && (
          <p className="empty-suggestions">
            {query.trim()
              ? 'Nenhuma pessoa encontrada.'
              : 'Ainda não há pessoas para sugerir.'}
          </p>
        )}

        {people.map((person) => {
          const name = person.display_name || person.username
          const isLoading = followLoading.includes(person.id)

          return (
            <div className="suggestion" key={person.id}>
              <Avatar name={name} image={person.avatar} />

              <div className="suggestion-info">
                <strong>{name}</strong>
                <span>@{person.username}</span>
              </div>

              <button
                className="follow-button"
                onClick={() => toggleFollow(person)}
                disabled={isLoading}
              >
                {isLoading
                  ? '...'
                  : person.is_following
                    ? 'Seguindo'
                    : 'Seguir'}
              </button>
            </div>
          )
        })}
      </section>

      <section className="side-card trending-card">
        <div className="side-card-heading">
          <h3>Assuntos em alta</h3>
          <MoreHorizontal size={20} />
        </div>
        <div className="trend">
          <span>Desenvolvimento</span>
          <strong>#programação</strong>
        </div>
        <div className="trend">
          <span>Comunidade</span>
          <strong>#tecnologia</strong>
        </div>
        <div className="trend">
          <span>Aprendizado</span>
          <strong>#estudos</strong>
        </div>
      </section>

      <footer className="sidebar-footer">
        Sobre · Privacidade · Termos
        <br />
        © 2026 SocialHub
      </footer>
    </aside>
  )
}

function FeedPage() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const [posts, setPosts] = useState([])
  const [content, setContent] = useState('')
  const [imageFile, setImageFile] = useState(null)
  const [showEmoji, setShowEmoji] = useState(false)
  const [loading, setLoading] = useState(true)
  const [publishing, setPublishing] = useState(false)
  const [likingPosts, setLikingPosts] = useState([])
  const [savingPosts, setSavingPosts] = useState([])
  const [error, setError] = useState('')

  const loadPosts = useCallback(async () => {
    setLoading(true)
    setError('')

    try {
      const { data } = await api.get('/posts/')
      setPosts(data.results || data)
    } catch {
      setError('Não foi possível carregar as publicações. Tente novamente.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadPosts()
  }, [loadPosts])

  async function publishPost(event) {
    event.preventDefault()

    const text = content.trim()
    if (!text || publishing) return

    setPublishing(true)
    setError('')

    try {
      let payload = { content: text }
      let config = {}

      if (imageFile) {
        payload = new FormData()
        payload.append('content', text)
        payload.append('image', imageFile)
        config = { headers: { 'Content-Type': 'multipart/form-data' } }
      }

      const { data } = await api.post('/posts/', payload, config)
      setPosts((current) => [data, ...current])
      setContent('')
      setImageFile(null)
      const fileInput = document.getElementById('post-image-input')
      if (fileInput) fileInput.value = ''
    } catch (err) {
      const message = err.response?.data?.content?.[0] || err.response?.data?.image?.[0]
      setError(message || 'Não foi possível publicar. Tente novamente.')
    } finally {
      setPublishing(false)
    }
  }

  async function toggleLike(postId, currentlyLiked) {
    if (likingPosts.includes(postId)) return

    setLikingPosts((current) => [...current, postId])

    try {
      const endpoint = `/interactions/posts/${postId}/like/`
      const { data } = currentlyLiked
        ? await api.delete(endpoint)
        : await api.post(endpoint)

      setPosts((current) =>
        current.map((post) =>
          post.id === postId
            ? {
                ...post,
                is_liked: data.liked,
                likes_count: data.likes_count,
              }
            : post,
        ),
      )
    } catch {
      setError('Não foi possível atualizar a curtida.')
    } finally {
      setLikingPosts((current) =>
        current.filter((id) => id !== postId),
      )
    }
  }


  async function toggleSave(postId, currentlySaved) {
    if (savingPosts.includes(postId)) return

    setSavingPosts((current) => [...current, postId])
    try {
      const endpoint = `/interactions/posts/${postId}/save/`
      if (currentlySaved) {
        await api.delete(endpoint)
      } else {
        await api.post(endpoint)
      }

      setPosts((current) =>
        current.map((post) =>
          post.id === postId
            ? { ...post, is_saved: !currentlySaved }
            : post,
        ),
      )
    } catch {
      setError('Não foi possível salvar a publicação.')
    } finally {
      setSavingPosts((current) => current.filter((id) => id !== postId))
    }
  }

  const handleFollowChange = useCallback(() => {
    loadPosts()
  }, [loadPosts])

  async function handleLogout() {
    try {
      await logout()
    } finally {
      navigate('/login')
    }
  }

  return (
    <div className="app-shell">
      <Sidebar
        user={user}
        onLogout={handleLogout}
        onNewPost={() => document.querySelector('.composer textarea')?.focus()}
      />

      <main className="main-content">
        <header className="mobile-header">
          <a className="brand" href="/">
            <span className="brand-symbol">s.</span>
            <span>socialhub</span>
          </a>
          <button className="icon-button">
            <Bell size={21} />
          </button>
        </header>

        <div className="feed-heading">
          <div>
            <span className="eyebrow">SUA COMUNIDADE</span>
            <h1>Início</h1>
          </div>
          <button className="feed-filter">Seguindo</button>
        </div>

        <form className="composer" onSubmit={publishPost}>
          <div className="composer-top">
            <Avatar
              name={user.display_name || user.username}
              image={user.avatar}
            />
            <textarea
              value={content}
              onChange={(event) => setContent(event.target.value)}
              placeholder="O que está acontecendo?"
              maxLength={280}
              rows={3}
            />
          </div>

          <div className="composer-bottom">
            <div className="composer-tools">
              <button
                type="button"
                title="Adicionar imagem"
                onClick={() => document.getElementById('post-image-input')?.click()}
              >
                <Image size={19} />
              </button>
              <input
                id="post-image-input"
                type="file"
                accept="image/*"
                hidden
                onChange={(event) => setImageFile(event.target.files?.[0] || null)}
              />
              <button
                type="button"
                title="Adicionar emoji"
                onClick={() => setShowEmoji((value) => !value)}
              >
                <Smile size={19} />
              </button>
              <span>{content.length}/280</span>
            </div>
            {showEmoji && (
              <div className="emoji-picker">
                {['😀','😂','🥰','😍','🤩','😊','🔥','❤️','👏','🎉','✨','🚀','💻','📚','🙌','💜'].map((emoji) => (
                  <button
                    type="button"
                    key={emoji}
                    onClick={() => {
                      setContent((value) => (value + emoji).slice(0, 280))
                      setShowEmoji(false)
                    }}
                  >
                    {emoji}
                  </button>
                ))}
              </div>
            )}
            {imageFile && (
              <p className="selected-image">
                Imagem selecionada: {imageFile.name}
                <button type="button" onClick={() => {
                  setImageFile(null)
                  const input = document.getElementById('post-image-input')
                  if (input) input.value = ''
                }}>Remover</button>
              </p>
            )}
            <button
              className="publish-button"
              type="submit"
              disabled={!content.trim() || publishing}
            >
              {publishing ? 'Publicando...' : 'Publicar'}
            </button>
          </div>
        </form>

        {error && (
          <div className="feed-error" role="alert">
            {error}
            <button onClick={() => setError('')}>Fechar</button>
          </div>
        )}

        <div className="feed-list">
          {loading ? (
            <p className="feed-message">Carregando publicações...</p>
          ) : posts.length > 0 ? (
            posts.map((post) => (
              <PostCard
                key={post.id}
                post={post}
                onLike={toggleLike}
                liking={likingPosts.includes(post.id)}
                onSave={toggleSave}
                saving={savingPosts.includes(post.id)}
              />
            ))
          ) : (
            <div className="feed-message">
              <h3>Seu feed está vazio por enquanto.</h3>
              <p>
                Quando você seguir outras pessoas, as publicações delas
                aparecerão aqui.
              </p>
            </div>
          )}
        </div>

        {!loading && posts.length > 0 && (
          <div className="feed-end">
            Você chegou ao final das publicações.
          </div>
        )}
      </main>

      <RightSidebar onFollowChange={handleFollowChange} />

      <nav className="mobile-navigation">
        <a className="mobile-nav-active" href="/"><Home size={22} /></a>
        <a href="#"><Search size={22} /></a>
        <a href="#" onClick={() => document.querySelector('.composer textarea')?.focus()}>
          <Plus size={22} />
        </a>
        <a href="#"><Bell size={22} /></a>
        <a href="#"><UserRound size={22} /></a>
      </nav>
    </div>
  )
}

export default FeedPage
