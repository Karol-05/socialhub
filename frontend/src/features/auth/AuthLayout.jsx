import { Link } from 'react-router-dom'

export default function AuthLayout({ children, subtitle, footer, title }) {
  return (
    <main className="auth-page">
      <section className="auth-brand-panel">
        <Link to="/login" className="brand auth-brand">
          <span className="brand-symbol">s.</span>
          <span>socialhub</span>
        </Link>

        <div className="auth-brand-message">
          <span className="eyebrow">CONECTE-SE. COMPARTILHE. EVOLUA.</span>
          <h1>Ideias ganham força quando são compartilhadas.</h1>
          <p>
            Um espaço para encontrar pessoas, trocar experiências e
            construir conexões.
          </p>
        </div>

        <span className="auth-brand-caption">Sua comunidade começa aqui.</span>
      </section>

      <section className="auth-form-panel">
        <div className="auth-form-container">
          <div className="auth-mobile-brand">
            <span className="brand-symbol">s.</span>
            <span>socialhub</span>
          </div>

          <span className="eyebrow">BEM-VINDO AO SOCIALHUB</span>
          <h2>{title}</h2>
          <p className="auth-subtitle">{subtitle}</p>

          {children}

          <div className="auth-footer">{footer}</div>
        </div>
      </section>
    </main>
  )
}
