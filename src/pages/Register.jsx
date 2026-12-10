
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import logo from '../assets/sakhicare-logo.png'
import { registerUser } from '../services/auth'
import './Register.css'

function Register() {
  const navigate = useNavigate()

  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()

    setError('')
    setLoading(true)

    const form = new FormData(event.currentTarget)

    const user = {
      name: form.get('fullName').trim(),
      age: Number(form.get('age')),
      email: form.get('email').trim(),
      password: form.get('password'),
    }

    try {
      const result = await registerUser(user)

      // Redirect only after the backend confirms registration.
      navigate('/login', {
        state: {
          message: result.message || 'Registration successful! Please log in.',
          email: user.email,
        },
      })
    } catch (err) {
      setError(err.message || 'Registration failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="auth-page">
      <section className="auth-art">
        <Link to="/login" className="auth-brand">
          <img src={logo} alt="SakhiCare lotus logo" />
          <span>
            Sakhi<span>Care</span>
          </span>
        </Link>

        <div className="auth-art-copy">
          <p className="auth-eyebrow">A SPACE THAT STARTS WITH YOU</p>
          <h1>
            Begin with care.
            <br />
            <em>Grow with understanding.</em>
          </h1>
          <p className="auth-description">
            Start your personal wellness journal and keep your
            cycle records, symptoms and self-care notes together.
          </p>
        </div>

        <span className="auth-decoration auth-decoration-one">✿</span>
        <span className="auth-decoration auth-decoration-two">❧</span>
      </section>

      <section className="auth-form-side">
        <form
          className="auth-form register-form"
          onSubmit={handleSubmit}
        >
          <p className="form-eyebrow">WELCOME TO SAKHICARE</p>
          <h2>Create your account</h2>
          <p className="form-description">
            A personal space for your wellness journey.
          </p>

          {error && (
            <p role="alert" className="auth-error">
              {error}
            </p>
          )}

          <div className="register-personal-row">
            <div className="register-field">
              <label htmlFor="fullName">Full name</label>
              <input
                id="fullName"
                name="fullName"
                type="text"
                placeholder="Enter your full name"
                autoComplete="name"
                required
              />
            </div>

            <div className="register-field">
              <label htmlFor="age">Age</label>
              <input
                id="age"
                name="age"
                type="number"
                placeholder="Age"
                min="13"
                max="120"
                required
              />
            </div>
          </div>

          <label htmlFor="registerEmail">Email address</label>
          <input
            id="registerEmail"
            name="email"
            type="email"
            placeholder="you@example.com"
            autoComplete="email"
            required
          />

          <label htmlFor="registerPassword">Password</label>
          <input
            id="registerPassword"
            name="password"
            type="password"
            placeholder="Create a password"
            autoComplete="new-password"
            minLength="8"
            required
          />

          <button
            className="auth-submit"
            type="submit"
            disabled={loading}
          >
            <span>
              {loading ? 'Creating account...' : 'Create account'}
            </span>
            <span>→</span>
          </button>

          <p className="auth-switch">
            Already have an account? <Link to="/login">Login</Link>
          </p>

          <p className="auth-disclaimer">
            Your information should remain private and secure.
          </p>
        </form>
      </section>
    </main>
  )
}

export default Register
