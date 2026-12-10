import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import logo from '../assets/sakhicare-logo.png'
import './CycleTracker.css'

const API_BASE_URL = 'http://localhost:8080/api/cycle-records'

const menuItems = [
  { icon: '⌂', label: 'Dashboard', path: '/dashboard' },
  { icon: '♡', label: 'Personal Health History', path: '/health-history' },
  { icon: '▦', label: 'Menstrual Cycle Tracker', path: '/cycle-tracker' },
  { icon: '☻', label: 'Symptom & Lifestyle Diary', path: '/symptom-diary' },
  { icon: '✿', label: 'PCOS Care Chatbot', path: '/pcos-chatbot' },
  { icon: '❧', label: 'Home Remedies & Self-care', path: '/self-care' },
]

function formatDate(date) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

function getCurrentUserId() {
  try {
    const savedUser = localStorage.getItem('sakhicareUser')
    if (!savedUser) return null

    const user = JSON.parse(savedUser)
    const id = Number(user?.id)

    return Number.isSafeInteger(id) && id > 0 ? id : null
  } catch {
    return null
  }
}

function normalizeApiRecord(record) {
  return {
    id: Number(record.id),
    userId: Number(record.userId),
    startDate: record.startDate || '',
    endDate: record.endDate || '',
    bleeding: record.bleedingLevel || 'Medium',
    pain: record.painLevel || 'None',
    notes: record.notes || '',
  }
}

function CycleTracker() {
  const today = new Date()
  const todayString = formatDate(today)

  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')
  const [bleeding, setBleeding] = useState('Medium')
  const [pain, setPain] = useState('None')
  const [notes, setNotes] = useState('')
  const [records, setRecords] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [message, setMessage] = useState('')
  const [calendarMonth, setCalendarMonth] = useState(
    new Date(today.getFullYear(), today.getMonth(), 1)
  )

  // Load cycle records from Java API / MySQL.
  useEffect(() => {
    const userId = getCurrentUserId()

    if (!userId) {
      setMessage('Please sign in again to load your cycle records.')
      setIsLoading(false)
      return
    }

    let cancelled = false

    async function loadRecords() {
      try {
        const response = await fetch(
          `${API_BASE_URL}?userId=${encodeURIComponent(userId)}`
        )

        const data = await response.json().catch(() => null)

        if (!response.ok) {
          throw new Error(
            data?.message || 'Could not load cycle records.'
          )
        }

        if (!Array.isArray(data)) {
          throw new Error('The server returned an unexpected response.')
        }

        if (!cancelled) {
          const normalized = data
            .map(normalizeApiRecord)
            .sort((a, b) => b.startDate.localeCompare(a.startDate))

          setRecords(normalized)
          setMessage('')
        }
      } catch (error) {
        if (!cancelled) {
          setMessage(
            error.message ||
            'Could not load records. Check that the SakhiCare backend is running.'
          )
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false)
        }
      }
    }

    loadRecords()

    return () => {
      cancelled = true
    }
  }, [])

  function openDatePicker(event) {
    if (typeof event.currentTarget.showPicker === 'function') {
      try {
        event.currentTarget.showPicker()
      } catch {
        // The browser may still open the native date picker normally.
      }
    }
  }

  // Save a period entry to MySQL through the Java API.
  async function handleSubmit(event) {
    event.preventDefault()
    setMessage('')

    if (!startDate) {
      setMessage('Please select the period start date.')
      return
    }

    if (startDate > todayString) {
      setMessage('Period start date cannot be in the future.')
      return
    }

    if (endDate && endDate < startDate) {
      setMessage('End date cannot be earlier than start date.')
      return
    }

    if (endDate && endDate > todayString) {
      setMessage('Period end date cannot be in the future.')
      return
    }

    if (records.some((record) => record.startDate === startDate)) {
      setMessage('A period entry with this start date already exists.')
      return
    }

    const userId = getCurrentUserId()

    if (!userId) {
      setMessage('Please sign in again before saving a period entry.')
      return
    }

    setIsSaving(true)

    try {
      const response = await fetch(API_BASE_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          userId,
          startDate,
          endDate: endDate || null,
          bleedingLevel: bleeding,
          painLevel: pain,
          notes: notes.trim(),
        }),
      })

      const data = await response.json().catch(() => null)

      if (!response.ok) {
        throw new Error(
          data?.message || 'Could not save the period entry.'
        )
      }

      const savedRecord = normalizeApiRecord(data)

      setRecords((previous) =>
        [savedRecord, ...previous].sort((a, b) =>
          b.startDate.localeCompare(a.startDate)
        )
      )

      setCalendarMonth(
        new Date(
          Number(startDate.slice(0, 4)),
          Number(startDate.slice(5, 7)) - 1,
          1
        )
      )

      setStartDate('')
      setEndDate('')
      setBleeding('Medium')
      setPain('None')
      setNotes('')
      setMessage('Period entry saved to your SakhiCare database!')
    } catch (error) {
      setMessage(
        error.message ||
        'Could not save the entry. Check that the backend is running.'
      )
    } finally {
      setIsSaving(false)
    }
  }

  function getDuration(record) {
    if (!record.endDate) return null

    const start = new Date(`${record.startDate}T12:00:00`)
    const end = new Date(`${record.endDate}T12:00:00`)

    return Math.round((end - start) / 86400000) + 1
  }

  const year = calendarMonth.getFullYear()
  const month = calendarMonth.getMonth()
  const daysInMonth = new Date(year, month + 1, 0).getDate()
  const firstDay = new Date(year, month, 1).getDay()

  const calendarCells = [
    ...Array(firstDay).fill(null),
    ...Array.from({ length: daysInMonth }, (_, index) => index + 1),
  ]

  function dateForDay(day) {
    return `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`
  }

  function isPeriodDate(date) {
    return records.some((record) => {
      const lastDate = record.endDate || record.startDate
      return date >= record.startDate && date <= lastDate
    })
  }

  const sortedRecords = [...records].sort((a, b) =>
    a.startDate.localeCompare(b.startDate)
  )

  const cycleLengths = sortedRecords.slice(1).map((record, index) => {
    const previous = new Date(
      `${sortedRecords[index].startDate}T12:00:00`
    )
    const current = new Date(`${record.startDate}T12:00:00`)

    return Math.round((current - previous) / 86400000)
  })

  const averageCycleLength = cycleLengths.length
    ? Math.round(
      cycleLengths.reduce((sum, value) => sum + value, 0) /
      cycleLengths.length
    )
    : null

  const latestRecord = records[0]
  const latestDuration = latestRecord ? getDuration(latestRecord) : null

  // Delete the record from MySQL before removing it from the page.
  async function deleteRecord(id) {
    const confirmed = window.confirm(
      'Delete this period entry? This cannot be undone.'
    )

    if (!confirmed) return

    const userId = getCurrentUserId()

    if (!userId) {
      setMessage('Please sign in again before deleting a period entry.')
      return
    }

    setMessage('')

    try {
      const response = await fetch(
        `${API_BASE_URL}/${encodeURIComponent(id)}?userId=${encodeURIComponent(userId)}`,
        { method: 'DELETE' }
      )

      const data = await response.json().catch(() => null)

      if (!response.ok) {
        throw new Error(
          data?.message || 'Could not delete the period entry.'
        )
      }

      setRecords((previous) =>
        previous.filter((record) => record.id !== Number(id))
      )

      setMessage('Period entry deleted from your SakhiCare database.')
    } catch (error) {
      setMessage(
        error.message ||
        'Could not delete the entry. Check that the backend is running.'
      )
    }
  }

  return (
    <div className="ct-dashboard">
      <aside className="ct-sidebar">
        <Link to="/dashboard" className="ct-brand">
          <img src={logo} alt="SakhiCare lotus logo" />
          <span>
            Sakhi<span>Care</span>
          </span>
        </Link>

        <p className="ct-menu-label">YOUR SPACE</p>

        <nav className="ct-nav">
          {menuItems.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              className={`ct-nav-link ${item.path === '/cycle-tracker' ? 'ct-nav-active' : ''
                }`}
            >
              <span className="ct-nav-icon">{item.icon}</span>
              <span>{item.label}</span>
            </Link>
          ))}
        </nav>

        <div className="ct-sidebar-bottom">
          <div className="ct-sidebar-note">
            <span>♡</span>
            <p>Your journey, your pace.</p>
          </div>

          <Link to="/login" className="ct-logout">
            ↪ Sign out
          </Link>
        </div>
      </aside>

      <main className="ct-main">
        <header className="ct-header">
          <div>
            <p className="ct-date-label">
              {today
                .toLocaleDateString('en', {
                  weekday: 'long',
                  day: 'numeric',
                  month: 'long',
                })
                .toUpperCase()}
            </p>

            <h1>
              Your cycle, <em>your story</em> <span>✿</span>
            </h1>

            <p className="ct-subtitle">
              Understand your cycle, one check-in at a time.
            </p>
          </div>

          <div className="ct-profile-mark" aria-label="Profile">
            ♡
          </div>
        </header>

        <section className="ct-banner">
          <div className="ct-banner-copy">
            <p className="ct-eyebrow">MENSTRUAL WELLNESS</p>

            <h2>
              Listen to your body.
              <br />
              <em>Track with care.</em>
            </h2>

            <p>
              Keep your period dates and daily experiences together
              to understand your personal patterns.
            </p>
          </div>

          <div className="ct-banner-art" aria-hidden="true">
            <div className="ct-banner-sun" />
            <div className="ct-banner-orbit" />
            <img src={logo} alt="" />
            <span className="ct-banner-flower">✿</span>
            <span className="ct-banner-leaf">❧</span>
          </div>
        </section>

        <section className="ct-stats">
          <article className="ct-stat-card ct-stat-pink">
            <span className="ct-stat-icon">▦</span>

            <div>
              <p>Latest period start</p>

              <h3>
                {latestRecord
                  ? new Date(`${latestRecord.startDate}T12:00:00`)
                    .toLocaleDateString('en-IN', {
                      day: 'numeric',
                      month: 'short',
                    })
                  : '—'}
              </h3>

              <span>From your recorded dates</span>
            </div>
          </article>

          <article className="ct-stat-card ct-stat-peach">
            <span className="ct-stat-icon">♡</span>

            <div>
              <p>Period duration</p>

              <h3>
                {latestDuration !== null
                  ? `${latestDuration} days`
                  : '—'}
              </h3>

              <span>
                {latestRecord && !latestRecord.endDate
                  ? 'Select an end date to calculate'
                  : 'Based on your latest entry'}
              </span>
            </div>
          </article>

          <article className="ct-stat-card ct-stat-lilac">
            <span className="ct-stat-icon">◷</span>

            <div>
              <p>Average cycle length</p>

              <h3>
                {averageCycleLength !== null
                  ? `${averageCycleLength} days`
                  : '—'}
              </h3>

              <span>
                {cycleLengths.length
                  ? 'Calculated from recorded starts'
                  : 'Requires two period start dates'}
              </span>
            </div>
          </article>
        </section>

        <section className="ct-panel ct-form-panel">
          <div className="ct-panel-heading">
            <div>
              <p className="ct-eyebrow">YOUR PERIOD LOG</p>
              <h2>Record your period</h2>
            </div>

            <span className="ct-heart-mark">♡</span>
          </div>

          <p className="ct-form-intro">
            Select your dates using the calendar picker and add any
            details you want to remember.
          </p>

          <form className="ct-form" onSubmit={handleSubmit}>
            <div className="ct-fields">
              <label>
                Period start date *
                <input
                  type="date"
                  max={todayString}
                  value={startDate}
                  onChange={(event) => {
                    const value = event.target.value
                    setStartDate(value)

                    if (endDate && value && endDate < value) {
                      setEndDate('')
                    }
                  }}
                  onClick={openDatePicker}
                  required
                />
              </label>

              <label>
                Period end date
                <input
                  type="date"
                  min={startDate || undefined}
                  max={todayString}
                  value={endDate}
                  onChange={(event) => setEndDate(event.target.value)}
                  onClick={openDatePicker}
                />
              </label>

              <label>
                Bleeding level
                <select
                  value={bleeding}
                  onChange={(event) => setBleeding(event.target.value)}
                >
                  <option>Spotting</option>
                  <option>Light</option>
                  <option>Medium</option>
                  <option>Heavy</option>
                </select>
              </label>

              <label>
                Pain level
                <select
                  value={pain}
                  onChange={(event) => setPain(event.target.value)}
                >
                  <option>None</option>
                  <option>Mild</option>
                  <option>Moderate</option>
                  <option>Severe</option>
                </select>
              </label>
            </div>

            <label className="ct-notes-label">
              Notes (optional)
              <textarea
                rows={3}
                value={notes}
                onChange={(event) => setNotes(event.target.value)}
                placeholder="Cramps, spotting, symptoms or anything else you noticed..."
              />
            </label>

            <div className="ct-form-footer">
              <p role="status">{message}</p>

              <button type="submit" disabled={isSaving}>
                {isSaving ? 'Saving...' : '＋ Save period entry'}
              </button>
            </div>
          </form>
        </section>

        <section className="ct-content-grid">
          <article className="ct-panel ct-calendar-panel">
            <div className="ct-panel-heading">
              <div>
                <p className="ct-eyebrow">YOUR MONTH</p>

                <h2>
                  {calendarMonth.toLocaleDateString('en', {
                    month: 'long',
                    year: 'numeric',
                  })}
                </h2>
              </div>

              <div className="ct-month-controls">
                <button
                  type="button"
                  aria-label="Previous month"
                  onClick={() =>
                    setCalendarMonth(new Date(year, month - 1, 1))
                  }
                >
                  ‹
                </button>

                <button
                  type="button"
                  aria-label="Next month"
                  onClick={() =>
                    setCalendarMonth(new Date(year, month + 1, 1))
                  }
                >
                  ›
                </button>
              </div>
            </div>

            <div className="ct-calendar-grid">
              {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(
                (day) => (
                  <span className="ct-weekday" key={day}>
                    {day}
                  </span>
                )
              )}

              {calendarCells.map((day, index) => {
                if (day === null) {
                  return (
                    <span
                      className="ct-calendar-blank"
                      key={`blank-${index}`}
                    />
                  )
                }

                const date = dateForDay(day)
                const isToday = date === todayString
                const isPeriod = isPeriodDate(date)

                return (
                  <span
                    key={date}
                    title={isPeriod ? 'Recorded period date' : date}
                    className={[
                      'ct-calendar-day',
                      isToday ? 'ct-today' : '',
                      isPeriod ? 'ct-period-day' : '',
                    ]
                      .filter(Boolean)
                      .join(' ')}
                  >
                    {day}
                    {isPeriod && <i />}
                  </span>
                )
              })}
            </div>

            <div className="ct-calendar-legend">
              <span>
                <i className="ct-legend-period" /> Recorded period
              </span>

              <span>
                <i className="ct-legend-today" /> Today
              </span>
            </div>

            <p className="ct-empty-note">
              Calendar highlights use the period dates you have recorded.
            </p>
          </article>

          <article className="ct-panel ct-tips-panel">
            <div className="ct-panel-heading">
              <div>
                <p className="ct-eyebrow">GENTLE REMINDER</p>
                <h2>Care for yourself</h2>
              </div>

              <span className="ct-heart-mark">♡</span>
            </div>

            <div className="ct-tip">
              <span>01</span>

              <div>
                <h3>Track consistently</h3>
                <p>
                  Recording period start dates over several cycles can
                  help you understand your personal pattern.
                </p>
              </div>
            </div>

            <div className="ct-tip">
              <span>02</span>

              <div>
                <h3>Notice how you feel</h3>
                <p>
                  Record bleeding, pain and symptoms so you can discuss
                  persistent concerns with your doctor.
                </p>
              </div>
            </div>

            <div className="ct-tip">
              <span>03</span>

              <div>
                <h3>Know when to seek help</h3>
                <p>
                  Bleeding longer than seven days, persistent irregular
                  bleeding or severe pain deserves medical advice.
                </p>
              </div>
            </div>
          </article>
        </section>

        <section className="ct-panel ct-history-panel">
          <div className="ct-panel-heading">
            <div>
              <p className="ct-eyebrow">YOUR PERSONAL RECORDS</p>
              <h2>Period history</h2>
            </div>

            <span className="ct-count">{records.length} entries</span>
          </div>

          {isLoading ? (
            <div className="ct-history-empty">
              <h3>Loading your cycle records...</h3>
            </div>
          ) : records.length === 0 ? (
            <div className="ct-history-empty">
              <span>♡</span>
              <h3>Your cycle story starts here</h3>
              <p>
                No period records yet. Save your first entry above to
                begin building your history.
              </p>
            </div>
          ) : (
            <div className="ct-history-list">
              {records.map((record) => {
                const duration = getDuration(record)

                return (
                  <article className="ct-history-item" key={record.id}>
                    <span className="ct-history-icon">♡</span>

                    <div className="ct-history-details">
                      <h3>
                        {new Date(`${record.startDate}T12:00:00`)
                          .toLocaleDateString('en-IN', {
                            day: 'numeric',
                            month: 'long',
                            year: 'numeric',
                          })}
                      </h3>

                      <p>
                        End date: {record.endDate || 'Not recorded'}
                      </p>

                      <div className="ct-tags">
                        <span>{record.bleeding} bleeding</span>
                        <span>{record.pain} pain</span>

                        {duration !== null && (
                          <span>{duration} days</span>
                        )}
                      </div>

                      {record.notes && <p>{record.notes}</p>}

                      {duration !== null && duration > 7 && (
                        <p className="ct-health-warning">
                          This recorded period lasted more than seven days.
                          Consider discussing it with a healthcare professional.
                        </p>
                      )}

                      <button
                        type="button"
                        className="ct-delete-button"
                        onClick={() => deleteRecord(record.id)}
                        aria-label={`Delete period entry from ${record.startDate}`}
                        title="Delete this entry"
                      >
                        Delete
                      </button>
                    </div>
                  </article>
                )
              })}
            </div>
          )}
        </section>

        <footer className="ct-footer">
          <span>
            SakhiCare · A personal space for cycle and wellness tracking.
          </span>

          <span>Educational support, not a medical diagnosis.</span>
        </footer>
      </main>
    </div>
  )
}

export default CycleTracker