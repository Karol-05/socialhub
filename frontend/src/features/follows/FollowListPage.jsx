import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { UserRound, UserPlus, UserMinus } from 'lucide-react'
import api from '../../services/api'

export default function FollowListPage() {
  const location = useLocation()
  const isFollowers = location.pathname === '/followers'
  const endpoint = isFollowers ? '/follows/followers/' : '/follows/following/'

  const [people, setPeople] = useState([])
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState([])
  const [message, setMessage] = useState('')

  useEffect(() => {
    loadPeople()
  }, [endpoint])

  async function loadPeople() {
    setLoading(true)
    try {
      const response = await api.get(endpoint)
      const data = response.data
      setPeople(Array.isArray(data) ? data : data.results || data.followers || data.following || [])
    } catch {
      setMessage('Não foi possível carregar a lista.')
    } finally {
      setLoading(false)
    }
  }

  async function toggleFollow(person) {
    setBusy((current) => [...current, person.id])
    try {
      if (person.is_following) {
        await api.delete(`/follows/${person.id}/`)
      } else {
        await api.post(`/follows/${person.id}/`)
      }

      setPeople((current) =>
        current.map((item) =>
          item.id === person.id
            ? { ...item, is_following: !item.is_following }
            : item
        )
      )
    } catch {
      setMessage('Não foi possível atualizar o acompanhamento.')
    } finally {
      setBusy((current) => current.filter((id) => id !== person.id))
    }
  }

  return (
    <main className="main-content">
      <header className="feed-heading">
        <div>
          <span className="eyebrow">COMUNIDADE</span>
          <h1>{isFollowers ? 'Seguidores' : 'Seguindo'}</h1>
          <p>{people.length} {isFollowers ? 'pessoas seguem você' : 'pessoas acompanhadas'}</p>
        </div>
      </header>

      <div className="follow-tabs">
        <Link className={isFollowers ? 'active' : ''} to="/followers">Seguidores</Link>
        <Link className={!isFollowers ? 'active' : ''} to="/following">Seguindo</Link>
      </div>

      {loading && <p className="feed-message">Carregando...</p>}
      {message && <p className="feed-message">{message}</p>}

      {!loading && people.length === 0 && (
        <section className="profile-panel follow-empty">
          <UserRound size={36} />
          <h2>{isFollowers ? 'Ainda sem seguidores' : 'Você ainda não segue ninguém'}</h2>
          <p>Explore a comunidade para encontrar pessoas.</p>
          <Link to="/explore" className="sidebar-post-button">Explorar pessoas</Link>
        </section>
      )}

      <section className="follow-list">
        {people.map((person) => (
          <article className="follow-card" key={person.id}>
            <div className="follow-person">
              <div className="follow-avatar">
                {person.avatar
                  ? <img src={person.avatar} alt="" />
                  : <UserRound size={24} />}
              </div>
              <div className="follow-person-info">
                <strong>{person.display_name || person.username}</strong>
                <span>@{person.username}</span>
                {person.bio && <p>{person.bio}</p>}
              </div>
            </div>

            <button
              className={person.is_following ? 'follow-action following' : 'follow-action'}
              onClick={() => toggleFollow(person)}
              disabled={busy.includes(person.id)}
            >
              {person.is_following
                ? <><UserMinus size={16} /> Deixar de seguir</>
                : <><UserPlus size={16} /> Seguir</>}
            </button>
          </article>
        ))}
      </section>
    </main>
  )
}
