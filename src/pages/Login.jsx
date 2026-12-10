
import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import logo from '../assets/sakhicare-logo.png'
import { loginUser } from '../services/auth'
import './Login.css'

function Login() {
  const navigate = useNavigate()
  const location = useLocation()

  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    setLoading(true)

    const form = new FormData(event.currentTarget)

    try {
      const result = await loginUser({
        email: form.get('username').trim(),
        password: form.get('password'),
      })

      // Store basic profile information for the current prototype.
      // This is not a secure authentication session.
      localStorage.setItem(
        'sakhicareUser',
        JSON.stringify({
          id: result.id,
          name: result.name,
          email: result.email,
        })
      )

      navigate('/dashboard', { replace: true })
    } catch (err) {
      setError(err.message || 'Login failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="auth-page">
      <section className="auth-art">
        <Link to="/login" className="auth-brand">
          <img src={logo} alt="SakhiCare lotus logo" />
          <span>Sakhi<span>Care</span></span>
        </Link>

        <div className="auth-art-copy">
          <p className="auth-eyebrow">A SPACE THAT STARTS WITH YOU</p>
          <h1>
            Your wellness<br />journey,
            <br />
            <em>your own rhythm.</em>
          </h1>
          <p className="auth-description">
            A gentle space to understand your cycle, record
            how you feel, and care for yourself one day at a time.
          </p>
        </div>

        <span className="auth-decoration auth-decoration-one">✿</span>
        <span className="auth-decoration auth-decoration-two">❧</span>
      </section>

      <section className="auth-form-side">
        <form className="auth-form" onSubmit={handleSubmit}>
          <p className="form-eyebrow">WELCOME BACK</p>
          <h2>Login to your space</h2>
          <p className="form-description">
            Your personal wellness journey is waiting for you.
          </p>

          {location.state?.message && (
            <p role="status">{location.state.message}</p>
          )}

          {error && (
            <p role="alert" className="auth-error">{error}</p>
          )}

          <label htmlFor="username">Email address</label>
          <input
            id="username"
            name="username"
            type="email"
            placeholder="Enter your registered email"
            autoComplete="username"
            defaultValue={location.state?.email || ''}
            required
          />

          <label htmlFor="password">Password</label>
          <input
            id="password"
            name="password"
            type="password"
            placeholder="Enter your password"
            autoComplete="current-password"
            required
          />

          <button
            className="auth-submit"
            type="submit"
            disabled={loading}
          >
            <span>{loading ? 'Logging in...' : 'Login'}</span>
            <span>→</span>
          </button>

          <p className="auth-switch">
            New to SakhiCare? <Link to="/register">Create an account</Link>
          </p>

          <p className="auth-disclaimer">
            Your records are personal. Your wellbeing comes first.
          </p>
        </form>
      </section>
    </main>
  )
}

export default Login
