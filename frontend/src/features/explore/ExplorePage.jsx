import { useEffect, useState } from 'react'
import { Compass, Search } from 'lucide-react'
import api from '../../services/api'

export default function ExplorePage() {
  const [query, setQuery] = useState('')
  const [people, setPeople] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [updating, setUpdating] = useState([])

  useEffect(() => {
    let active = true

    const timer = setTimeout(async () => {
      setLoading(true)
      setError('')

      try {
        const { data } = await api.get('/auth/search/', {
          params: query.trim() ? { q: query.trim() } : {},
        })

        if (active) setPeople(data.results || data)
      } catch {
        if (active) setError('Não foi possível carregar os usuários.')
      } finally {
        if (active) setLoading(false)
      }
    }, 300)

    return () => {
      active = false
      clearTimeout(timer)
    }
  }, [query])

  async function toggleFollow(person) {
    if (updating.includes(person.id)) return

    setUpdating((current) => [...current, person.id])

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
    } catch {
      setError('Não foi possível atualizar o seguimento.')
    } finally {
      setUpdating((current) =>
        current.filter((id) => id !== person.id),
      )
    }
  }

  return (
    <main className="main-content">
      <div className="feed-heading">
        <div>
          <span className="eyebrow">DESCUBRA COMUNIDADES</span>
          <h1>Explorar</h1>
        </div>
      </div>

      <div className="search-box explore-search">
        <Search size={19} />
        <input
          type="search"
          placeholder="Buscar pessoas por nome ou usuário..."
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          aria-label="Buscar pessoas"
        />
      </div>

      <section className="explore-results">
        <h2>
          <Compass size={19} />
          {query.trim() ? 'Resultados da busca' : 'Pessoas na comunidade'}
        </h2>

        {loading && <p className="feed-message">Buscando pessoas...</p>}

        {error && <p className="feed-error" role="alert">{error}</p>}

        {!loading && !error && people.length === 0 && (
          <p className="feed-message">
            {query.trim()
              ? 'Nenhuma pessoa encontrada.'
              : 'Ainda não há pessoas para mostrar.'}
          </p>
        )}

        {people.map((person) => {
          const name = person.display_name || person.username
          const isUpdating = updating.includes(person.id)

          return (
            <article className="explore-person" key={person.id}>
              {person.avatar ? (
                <img src={person.avatar} alt="" className="avatar" />
              ) : (
                <div className="avatar avatar-lavender">
                  {name.slice(0, 2).toUpperCase()}
                </div>
              )}

              <div className="explore-person-info">
                <strong>{name}</strong>
                <span>@{person.username}</span>
                {person.bio && <p>{person.bio}</p>}
              </div>

              <button
                className="follow-button"
                onClick={() => toggleFollow(person)}
                disabled={isUpdating}
              >
                {isUpdating
                  ? '...'
                  : person.is_following
                    ? 'Seguindo'
                    : 'Seguir'}
              </button>
            </article>
          )
        })}
      </section>
    </main>
  )
}
