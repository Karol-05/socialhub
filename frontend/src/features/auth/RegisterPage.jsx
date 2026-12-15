import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { Eye, EyeOff, LockKeyhole, Mail, UserRound } from 'lucide-react'
import { useAuth } from './AuthContext'
import AuthLayout from './AuthLayout'

function getErrorMessage(data) {
  if (!data) return 'Não foi possível criar sua conta.'

  return Object.entries(data)
    .map(([field, messages]) => {
      const message = Array.isArray(messages) ? messages.join(' ') : messages
      return `${field}: ${message}`
    })
    .join(' ')
}

export default function RegisterPage() {
  const { user, register } = useAuth()
  const navigate = useNavigate()

  const [form, setForm] = useState({
    display_name: '',
    username: '',
    email: '',
    password: '',
    password_confirm: '',
  })
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  if (user) return <Navigate to="/" replace />

  function updateField(event) {
    setForm((current) => ({
      ...current,
      [event.target.name]: event.target.value,
    }))
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')

    if (form.password !== form.password_confirm) {
      setError('As senhas não coincidem.')
      return
    }

    setSubmitting(true)

    try {
      await register(form)
      navigate('/login', {
        replace: true,
        state: { message: 'Conta criada. Entre com seu e-mail e senha.' },
      })
    } catch (err) {
      setError(getErrorMessage(err.response?.data))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <AuthLayout
      title="Crie sua conta"
      subtitle="Faça parte de uma comunidade de ideias e conexões."
      footer={
        <>
          Já tem uma conta? <Link to="/login">Entrar</Link>
        </>
      }
    >
      <form className="auth-form" onSubmit={handleSubmit}>
        <label htmlFor="display_name">Nome de exibição</label>
        <div className="auth-input-wrap">
          <UserRound size={18} />
          <input
            id="display_name"
            name="display_name"
            placeholder="Como deseja ser chamado?"
            value={form.display_name}
            onChange={updateField}
          />
        </div>

        <label htmlFor="username">Nome de usuário</label>
        <div className="auth-input-wrap">
          <span className="input-prefix">@</span>
          <input
            id="username"
            name="username"
            placeholder="seuusuario"
            value={form.username}
            onChange={updateField}
            required
          />
        </div>

        <label htmlFor="register-email">E-mail</label>
        <div className="auth-input-wrap">
          <Mail size={18} />
          <input
            id="register-email"
            name="email"
            type="email"
            autoComplete="email"
            placeholder="seuemail@exemplo.com"
            value={form.email}
            onChange={updateField}
            required
          />
        </div>

        <label htmlFor="register-password">Senha</label>
        <div className="auth-input-wrap">
          <LockKeyhole size={18} />
          <input
            id="register-password"
            name="password"
            type={showPassword ? 'text' : 'password'}
            autoComplete="new-password"
            placeholder="Crie uma senha"
            value={form.password}
            onChange={updateField}
            required
          />
          <button
            type="button"
            className="password-toggle"
            onClick={() => setShowPassword((value) => !value)}
            aria-label={showPassword ? 'Ocultar senha' : 'Mostrar senha'}
          >
            {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        </div>

        <label htmlFor="password_confirm">Confirmar senha</label>
        <div className="auth-input-wrap">
          <LockKeyhole size={18} />
          <input
            id="password_confirm"
            name="password_confirm"
            type="password"
            autoComplete="new-password"
            placeholder="Digite a senha novamente"
            value={form.password_confirm}
            onChange={updateField}
            required
          />
        </div>

        {error && <p className="auth-error">{error}</p>}

        <button className="auth-submit" type="submit" disabled={submitting}>
          {submitting ? 'Criando conta...' : 'Criar minha conta'}
        </button>
      </form>
    </AuthLayout>
  )
}
