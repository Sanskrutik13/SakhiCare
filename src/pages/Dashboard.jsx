
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import logo from '../assets/sakhicare-logo.png'
import './Dashboard.css'

const API_URL = 'http://localhost:8080/api/cycle-records'

const menuItems = [
  { icon: '⌂', label: 'Dashboard', path: '/dashboard' },
  { icon: '♡', label: 'Personal Health History', path: '/health-history' },
  { icon: '▦', label: 'Menstrual Cycle Tracker', path: '/cycle-tracker' },
  { icon: '☻', label: 'Symptom & Lifestyle Diary', path: '/symptom-diary' },
  { icon: '✿', label: 'PCOS Care Chatbot', path: '/pcos-chatbot' },
  { icon: '❧', label: 'Home Remedies & Self-care', path: '/self-care' },
]

function getUser() {
  try {
    return JSON.parse(localStorage.getItem('sakhicareUser') || 'null')
  } catch {
    return null
  }
}

function formatDate(dateString) {
  if (!dateString) return null

  const [year, month, day] = dateString
    .slice(0, 10)
    .split('-')
    .map(Number)

  return new Date(year, month - 1, day)
}

function Dashboard() {
  const today = new Date()

  const todayString = [
    today.getFullYear(),
    String(today.getMonth() + 1).padStart(2, '0'),
    String(today.getDate()).padStart(2, '0'),
  ].join('-')

  const user = getUser()
  const userName = user?.name || user?.fullName || 'there'
  const userId = Number(user?.id)

  const [cycleRecords, setCycleRecords] = useState([])
  const [loadingRecords, setLoadingRecords] = useState(true)
  const [dashboardError, setDashboardError] = useState('')

  const [calendarMonth, setCalendarMonth] = useState(
    new Date(today.getFullYear(), today.getMonth(), 1),
  )

  useEffect(() => {
    if (!Number.isSafeInteger(userId) || userId <= 0) {
      setDashboardError('Please sign in again to view your cycle records.')
      setLoadingRecords(false)
      return
    }

    let cancelled = false

    async function loadCycleRecords() {
      try {
        const response = await fetch(
          `${API_URL}?userId=${encodeURIComponent(userId)}`,
        )

        if (!response.ok) {
          throw new Error('Unable to load cycle records from the backend.')
        }

        const data = await response.json()

        if (!Array.isArray(data)) {
          throw new Error('Unexpected response from the backend.')
        }

        if (!cancelled) {
          setCycleRecords(
            data
              .filter((record) => record.startDate)
              .sort((a, b) => b.startDate.localeCompare(a.startDate)),
          )
          setDashboardError('')
        }
      } catch (error) {
        if (!cancelled) {
          setDashboardError(
            error.message || 'Please check that the backend is running.',
          )
        }
      } finally {
        if (!cancelled) {
          setLoadingRecords(false)
        }
      }
    }

    loadCycleRecords()

    return () => {
      cancelled = true
    }
  }, [userId])

  const monthName = calendarMonth.toLocaleDateString('en', {
    month: 'long',
    year: 'numeric',
  })

  const todayLabel = today.toLocaleDateString('en', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  })

  const year = calendarMonth.getFullYear()
  const month = calendarMonth.getMonth()

  const firstDay = new Date(year, month, 1)
  const daysInMonth = new Date(year, month + 1, 0).getDate()

  const calendarCells = [
    ...Array(firstDay.getDay()).fill(null),
    ...Array.from({ length: daysInMonth }, (_, index) => index + 1),
  ]

  // Calculate intervals between recorded cycle start dates.
  const chronologicalRecords = [...cycleRecords].sort((a, b) =>
    a.startDate.localeCompare(b.startDate),
  )

  const cycleLengths = []

  for (let index = 1; index < chronologicalRecords.length; index += 1) {
    const previous = formatDate(chronologicalRecords[index - 1].startDate)
    const current = formatDate(chronologicalRecords[index].startDate)

    if (previous && current) {
      const days = Math.round(
        (current.getTime() - previous.getTime()) / 86400000,
      )

      if (days >= 15 && days <= 60) {
        cycleLengths.push(days)
      }
    }
  }

  const averageCycleLength = cycleLengths.length
    ? Math.round(
      cycleLengths.reduce((sum, days) => sum + days, 0) /
      cycleLengths.length,
    )
    : 28

  const latestRecord = chronologicalRecords.at(-1)

  let nextPeriodDate = null

  if (latestRecord) {
    nextPeriodDate = formatDate(latestRecord.startDate)
    nextPeriodDate.setDate(
      nextPeriodDate.getDate() + averageCycleLength,
    )
  }

  function isPeriodDate(dateString) {
    return cycleRecords.some((record) => {
      const start = record.startDate?.slice(0, 10)
      const end = record.endDate?.slice(0, 10) || start

      return start && dateString >= start && dateString <= end
    })
  }

  function getCyclePhase() {
    if (!latestRecord) return '—'

    const startDate = formatDate(latestRecord.startDate)
    const todayDate = formatDate(todayString)

    const daysSinceStart = Math.floor(
      (todayDate.getTime() - startDate.getTime()) / 86400000,
    )

    if (daysSinceStart < 0) return 'Not started'
    if (daysSinceStart < 5) return 'Menstrual'

    if (daysSinceStart < Math.max(10, averageCycleLength - 14)) {
      return 'Follicular'
    }

    if (daysSinceStart < Math.max(14, averageCycleLength - 7)) {
      return 'Ovulatory*'
    }

    return 'Luteal'
  }

  const currentPhase = getCyclePhase()

  return (
    <div className="sc-dashboard">
      <aside className="sc-sidebar">
        <Link to="/dashboard" className="sc-brand">
          <img src={logo} alt="SakhiCare lotus logo" />
          <span>
            Sakhi<span>Care</span>
          </span>
        </Link>

        <p className="sc-menu-label">YOUR SPACE</p>

        <nav className="sc-nav">
          {menuItems.map((item, index) => (
            <Link
              key={item.path}
              to={item.path}
              className={`sc-nav-link ${index === 0 ? 'sc-nav-active' : ''
                }`}
            >
              <span className="sc-nav-icon">{item.icon}</span>
              <span>{item.label}</span>
            </Link>
          ))}
        </nav>

        <div className="sc-sidebar-bottom">
          <div className="sc-sidebar-note">
            <span>♡</span>
            <p>Your journey, your pace.</p>
          </div>

          <Link
            to="/login"
            className="sc-logout"
            onClick={(event) => {
              event.preventDefault()
              localStorage.removeItem('sakhicareUser')
              localStorage.removeItem('token')
              window.location.replace('/login')
            }}
          >
            ↪ Sign out
          </Link>
        </div>
      </aside>

      <main className="sc-main">
        <header className="sc-header">
          <div>
            <p className="sc-date-label">{todayLabel.toUpperCase()}</p>

            <h1>
              Hello, <em>{userName}</em> <span>✿</span>
            </h1>

            <p className="sc-subtitle">
              Take a breath. Let's check in with you today.
            </p>
          </div>

          <div className="sc-profile-mark" aria-label="Profile">
            ♡
          </div>
        </header>

        {dashboardError && (
          <p role="alert" className="sc-empty-note">
            {dashboardError}
          </p>
        )}

        <section className="sc-wellness-banner">
          <div className="sc-banner-copy">
            <p className="sc-eyebrow">YOUR WELLNESS JOURNEY</p>

            <h2>
              A little more care.
              <br />
              <em>A little more you.</em>
            </h2>

            <p>
              Every small check-in helps you understand your own patterns.
            </p>

            <Link to="/cycle-tracker" className="sc-banner-button">
              Explore your tracker <span>→</span>
            </Link>
          </div>

          <div className="sc-banner-art" aria-hidden="true">
            <div className="sc-banner-sun" />
            <div className="sc-banner-orbit" />
            <img src={logo} alt="" />
            <span className="sc-banner-flower">✿</span>
            <span className="sc-banner-leaf">❧</span>
          </div>
        </section>

        <section className="sc-stats">
          <article className="sc-stat-card sc-stat-pink">
            <span className="sc-stat-icon">▦</span>
            <div>
              <p>Next period estimate</p>
              <h3>
                {loadingRecords
                  ? '...'
                  : nextPeriodDate
                    ? nextPeriodDate.toLocaleDateString('en-IN', {
                      day: 'numeric',
                      month: 'short',
                    })
                    : '—'}
              </h3>
              <span>
                {latestRecord
                  ? `Estimated using a ${averageCycleLength}-day cycle`
                  : 'Record your cycle to get an estimate'}
              </span>
            </div>
          </article>

          <article className="sc-stat-card sc-stat-peach">
            <span className="sc-stat-icon">♡</span>
            <div>
              <p>Current cycle phase</p>
              <h3>{loadingRecords ? '...' : currentPhase}</h3>
              <span>
                {cycleLengths.length
                  ? 'Estimated from your recorded dates'
                  : 'More cycle records improve estimates'}
              </span>
            </div>
          </article>

          <article className="sc-stat-card sc-stat-lilac">
            <span className="sc-stat-icon">◷</span>
            <div>
              <p>Cycle records</p>
              <h3>{loadingRecords ? '...' : cycleRecords.length}</h3>
              <span>
                {cycleRecords.length === 1
                  ? '1 record saved'
                  : `${cycleRecords.length} records saved`}
              </span>
            </div>
          </article>
        </section>

        <section className="sc-content-grid">
          <article className="sc-panel sc-calendar-panel">
            <div className="sc-panel-heading">
              <div>
                <p className="sc-eyebrow">YOUR MONTH</p>
                <h2>{monthName}</h2>
              </div>

              <div className="sc-calendar-actions">
                <div className="sc-month-arrows">
                  <button
                    type="button"
                    onClick={() =>
                      setCalendarMonth(new Date(year, month - 1, 1))
                    }
                    aria-label="Previous month"
                  >
                    ‹
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      setCalendarMonth(new Date(year, month + 1, 1))
                    }
                    aria-label="Next month"
                  >
                    ›
                  </button>
                </div>

                <Link
                  to="/cycle-tracker"
                  className="sc-cycle-history-link"
                >
                  Cycle history <span>→</span>
                </Link>
              </div>
            </div>

            <div className="sc-calendar-grid">
              {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(
                (day) => (
                  <span className="sc-weekday" key={day}>
                    {day}
                  </span>
                ),
              )}

              {calendarCells.map((day, index) => {
                const dateString = day
                  ? [
                    year,
                    String(month + 1).padStart(2, '0'),
                    String(day).padStart(2, '0'),
                  ].join('-')
                  : ''

                const periodDay = day && isPeriodDate(dateString)

                return (
                  <span
                    key={`${day ?? 'blank'}-${index}`}
                    title={periodDay ? 'Recorded period date' : undefined}
                    className={`sc-calendar-day ${day === today.getDate() &&
                      month === today.getMonth() &&
                      year === today.getFullYear()
                      ? 'sc-today'
                      : ''
                      } ${day === null ? 'sc-empty-day' : ''} ${periodDay ? 'sc-legend-period-day' : ''
                      }`}
                  >
                    {day ?? ''}
                  </span>
                )
              })}
            </div>

            <div className="sc-calendar-legend">
              <span>
                <i className="sc-legend-period" /> Period records
              </span>
              <span>
                <i className="sc-legend-symptom" /> Logged symptoms
              </span>
            </div>

            <p className="sc-empty-note">
              {cycleRecords.length
                ? 'Highlighted dates are from your saved period records.'
                : 'Your saved cycle and symptom records will appear here.'}
            </p>
          </article>

          <article className="sc-panel sc-mood-panel">
            <div className="sc-panel-heading">
              <div>
                <p className="sc-eyebrow">DAILY CHECK-IN</p>
                <h2>How are you feeling?</h2>
              </div>

              <span className="sc-heart-mark">♡</span>
            </div>

            <p className="sc-mood-description">
              Take a moment for yourself. Choose a mood to begin your daily log.
            </p>

            <div className="sc-mood-grid">
              {[
                ['☺', 'Happy'],
                ['☻', 'Calm'],
                ['☹', 'Low'],
                ['◡', 'Tired'],
                ['〰', 'Anxious'],
                ['☹', 'Irritable'],
              ].map(([face, mood]) => (
                <button
                  key={mood}
                  className="sc-mood-option"
                  onClick={() => {
                    window.location.assign('/symptom-diary')
                  }}
                  type="button"
                >
                  <span>{face}</span>
                  {mood}
                </button>
              ))}
            </div>

            <Link to="/symptom-diary" className="sc-text-link">
              Open symptom & lifestyle diary →
            </Link>
          </article>
        </section>

        <section className="sc-panel sc-activity-panel">
          <div className="sc-panel-heading">
            <div>
              <p className="sc-eyebrow">YOUR PERSONAL RECORDS</p>
              <h2>Recent activity</h2>
            </div>

            <Link to="/health-history">View health history →</Link>
          </div>

          {loadingRecords ? (
            <div className="sc-activity-empty">
              <p>Loading your records...</p>
            </div>
          ) : cycleRecords.length ? (
            <div className="sc-activity-empty">
              <span>♡</span>
              <h3>Your recent cycle records</h3>

              {cycleRecords.slice(0, 3).map((record) => (
                <p key={record.id}>
                  Period started on{' '}
                  {formatDate(record.startDate)?.toLocaleDateString('en-IN', {
                    day: 'numeric',
                    month: 'short',
                    year: 'numeric',
                  })}
                  {record.endDate
                    ? ` · Ended ${formatDate(record.endDate)?.toLocaleDateString(
                      'en-IN',
                      {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric',
                      },
                    )}`
                    : ' · End date not entered'}
                </p>
              ))}

              <Link to="/cycle-tracker" className="sc-text-link">
                Open cycle tracker →
              </Link>
            </div>
          ) : (
            <div className="sc-activity-empty">
              <span>♡</span>
              <h3>Your story starts here</h3>
              <p>
                When you save a cycle, symptom, diary note or health entry,
                your recent activity will appear here.
              </p>

              <Link to="/cycle-tracker" className="sc-text-link">
                Add your first cycle record →
              </Link>
            </div>
          )}
        </section>

        <footer className="sc-footer">
          SakhiCare · A personal space for cycle and wellness tracking.
          <span>Educational support, not a medical diagnosis.</span>
        </footer>
      </main>
    </div>
  )
}

export default Dashboard
