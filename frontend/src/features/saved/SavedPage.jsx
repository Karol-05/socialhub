import { useCallback, useEffect, useState } from 'react'
import { Bookmark, Trash2 } from 'lucide-react'
import api from '../../services/api'

export default function SavedPage() {
  const [posts, setPosts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const loadSaved = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const { data } = await api.get('/interactions/saved/')
      setPosts(data.results || data)
    } catch {
      setError('Não foi possível carregar suas publicações salvas.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadSaved()
  }, [loadSaved])

  async function removePost(id) {
    try {
      await api.delete(`/interactions/posts/${id}/save/`)
      setPosts((current) => current.filter((post) => post.id !== id))
    } catch {
      setError('Não foi possível remover a publicação dos salvos.')
    }
  }

  return (
    <main className="main-content">
      <header className="feed-heading">
        <div>
          <span className="eyebrow">SUA COLEÇÃO</span>
          <h1>Publicações salvas</h1>
        </div>
      </header>

      {loading && <p className="feed-message">Carregando publicações salvas...</p>}
      {error && <p className="feed-error" role="alert">{error}</p>}

      {!loading && posts.length === 0 && !error && (
        <div className="empty-suggestions">
          <Bookmark size={30} />
          <h2>Nenhuma publicação salva</h2>
          <p>Use o marcador nas publicações para guardá-las aqui.</p>
        </div>
      )}

      {posts.map((post) => (
        <article className="post-card" key={post.id}>
          <div className="post-header">
            <strong>@{post.author || 'Usuário'}</strong>
            <button
              className="icon-button"
              onClick={() => removePost(post.id)}
              aria-label="Remover dos salvos"
            >
              <Trash2 size={18} />
            </button>
          </div>
          <p className="post-content">{post.content}</p>
          {post.image && <img className="post-image" src={post.image} alt="Imagem da publicação" />}
        </article>
      ))}
    </main>
  )
}
