
import { useState } from 'react'
import { Link } from 'react-router-dom'
import logo from '../assets/sakhicare-logo.png'
import './SymptomDiary.css'

const menuItems = [
  { icon: '⌂', label: 'Dashboard', path: '/dashboard' },
  { icon: '♡', label: 'Personal Health History', path: '/health-history' },
  { icon: '▦', label: 'Menstrual Cycle Tracker', path: '/cycle-tracker' },
  { icon: '☻', label: 'Symptom & Lifestyle Diary', path: '/symptom-diary' },
  { icon: '✿', label: 'PCOS Care Chatbot', path: '/pcos-chatbot' },
  { icon: '❧', label: 'Home Remedies & Self-care', path: '/self-care' },
]

const moodOptions = [
  { icon: '☺', label: 'Happy' },
  { icon: '☻', label: 'Calm' },
  { icon: '☹', label: 'Low' },
  { icon: '◡', label: 'Tired' },
  { icon: '〰', label: 'Anxious' },
  { icon: '☹', label: 'Irritable' },
]

const symptomOptions = [
  'Acne',
  'Bloating',
  'Cramps',
  'Headache',
  'Hair growth',
  'Hair fall',
  'Fatigue',
  'Cravings',
  'Irregular bleeding',
]

function SymptomDiary() {
  const today = new Date()
  const todayString = formatDate(today)

  const [entryDate, setEntryDate] = useState(todayString)
  const [selectedMood, setSelectedMood] = useState('')
  const [selectedSymptoms, setSelectedSymptoms] = useState([])
  const [sleep, setSleep] = useState('7–9 hours')
  const [energy, setEnergy] = useState('Moderate')
  const [exercise, setExercise] = useState('No exercise')
  const [notes, setNotes] = useState('')
  const [records, setRecords] = useState([])
  const [message, setMessage] = useState('')

  function toggleSymptom(symptom) {
    setSelectedSymptoms((previous) =>
      previous.includes(symptom)
        ? previous.filter((item) => item !== symptom)
        : [...previous, symptom]
    )
  }

  function handleSubmit(event) {
    event.preventDefault()

    if (!entryDate) {
      setMessage('Please select a date for your diary entry.')
      return
    }

    if (entryDate > todayString) {
      setMessage('Please select today or a date in the past.')
      return
    }

    const duplicate = records.some(
      (record) => record.entryDate === entryDate
    )

    if (duplicate) {
      setMessage('An entry already exists for this date in this session.')
      return
    }

    if (
      !selectedMood &&
      selectedSymptoms.length === 0 &&
      !notes.trim()
    ) {
      setMessage('Please choose a mood, symptom, or add a note.')
      return
    }

    const newRecord = {
      id: Date.now(),
      entryDate,
      mood: selectedMood,
      symptoms: [...selectedSymptoms],
      sleep,
      energy,
      exercise,
      notes: notes.trim(),
    }

    setRecords((previous) =>
      [newRecord, ...previous].sort((a, b) =>
        b.entryDate.localeCompare(a.entryDate)
      )
    )

    setSelectedMood('')
    setSelectedSymptoms([])
    setSleep('7–9 hours')
    setEnergy('Moderate')
    setExercise('No exercise')
    setNotes('')
    setMessage('Your diary entry has been added for this session.')
  }

  const moodCounts = records.reduce((counts, record) => {
    if (record.mood) {
      counts[record.mood] = (counts[record.mood] || 0) + 1
    }
    return counts
  }, {})

  const mostLoggedMood = Object.entries(moodCounts).sort(
    (a, b) => b[1] - a[1]
  )[0]?.[0]

  const symptomCounts = records.reduce((counts, record) => {
    record.symptoms.forEach((symptom) => {
      counts[symptom] = (counts[symptom] || 0) + 1
    })
    return counts
  }, {})

  const commonSymptom = Object.entries(symptomCounts).sort(
    (a, b) => b[1] - a[1]
  )[0]?.[0]

  return (
    <div className="sd-dashboard">
      <aside className="sd-sidebar">
        <Link to="/dashboard" className="sd-brand">
          <img src={logo} alt="SakhiCare lotus logo" />
          <span>Sakhi<span>Care</span></span>
        </Link>

        <p className="sd-menu-label">YOUR SPACE</p>

        <nav className="sd-nav">
          {menuItems.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              className={`sd-nav-link ${
                item.path === '/symptom-diary' ? 'sd-nav-active' : ''
              }`}
            >
              <span className="sd-nav-icon">{item.icon}</span>
              <span>{item.label}</span>
            </Link>
          ))}
        </nav>

        <div className="sd-sidebar-bottom">
          <div className="sd-sidebar-note">
            <span>♡</span>
            <p>Your feelings matter. Take it one day at a time.</p>
          </div>
          <Link to="/login" className="sd-logout">↪ Sign out</Link>
        </div>
      </aside>

      <main className="sd-main">
        <header className="sd-header">
          <div>
            <p className="sd-date-label">{today.toLocaleDateString(
              'en',
              { weekday: 'long', day: 'numeric', month: 'long' }
            ).toUpperCase()}</p>
            <h1>Your <em>daily diary</em> <span>✿</span></h1>
            <p className="sd-subtitle">
              Notice how you feel, care for yourself, and learn about your patterns.
            </p>
          </div>
          <div className="sd-profile-mark" aria-label="Wellness">♡</div>
        </header>

        <section className="sd-banner">
          <div className="sd-banner-copy">
            <p className="sd-eyebrow">YOUR DAILY CHECK-IN</p>
            <h2>Listen to your body.<br /><em>Be kind to yourself.</em></h2>
            <p>
              Your daily notes can help you notice patterns over time
              and prepare for conversations with your doctor.
            </p>
          </div>
          <div className="sd-banner-art" aria-hidden="true">
            <div className="sd-banner-sun" />
            <div className="sd-banner-orbit" />
            <img src={logo} alt="" />
            <span className="sd-banner-flower">✿</span>
            <span className="sd-banner-leaf">❧</span>
          </div>
        </section>

        <section className="sd-stats">
          <article className="sd-stat-card sd-stat-pink">
            <span className="sd-stat-icon">♡</span>
            <div>
              <p>Diary entries</p>
              <h3>{records.length}</h3>
              <span>Entries in this session</span>
            </div>
          </article>

          <article className="sd-stat-card sd-stat-peach">
            <span className="sd-stat-icon">☺</span>
            <div>
              <p>Most logged mood</p>
              <h3>{mostLoggedMood || '—'}</h3>
              <span>Based on your saved entries</span>
            </div>
          </article>

          <article className="sd-stat-card sd-stat-lilac">
            <span className="sd-stat-icon">✿</span>
            <div>
              <p>Frequently logged symptom</p>
              <h3>{commonSymptom || '—'}</h3>
              <span>Based on your saved entries</span>
            </div>
          </article>
        </section>

        <form className="sd-form" onSubmit={handleSubmit}>
          <section className="sd-panel">
            <div className="sd-panel-heading">
              <div>
                <p className="sd-eyebrow">01 · DAILY CHECK-IN</p>
                <h2>How are you feeling?</h2>
              </div>
              <span className="sd-heading-icon">♡</span>
            </div>

            <label className="sd-date-field">
              Diary date
              <input
                type="date"
                value={entryDate}
                max={todayString}
                onChange={(event) => setEntryDate(event.target.value)}
                onClick={(event) => {
                  if (event.currentTarget.showPicker) {
                    event.currentTarget.showPicker()
                  }
                }}
                required
              />
            </label>

            <p className="sd-field-title">Choose your mood</p>
            <div className="sd-mood-grid">
              {moodOptions.map((mood) => (
                <button
                  type="button"
                  key={mood.label}
                  className={`sd-mood-option ${
                    selectedMood === mood.label ? 'sd-mood-selected' : ''
                  }`}
                  aria-pressed={selectedMood === mood.label}
                  onClick={() => setSelectedMood(
                    selectedMood === mood.label ? '' : mood.label
                  )}
                >
                  <span>{mood.icon}</span>
                  {mood.label}
                </button>
              ))}
            </div>
          </section>

          <section className="sd-panel">
            <div className="sd-panel-heading">
              <div>
                <p className="sd-eyebrow">02 · BODY CHECK-IN</p>
                <h2>What have you noticed?</h2>
              </div>
              <span className="sd-heading-icon">✿</span>
            </div>

            <p className="sd-help">
              Select any symptoms you experienced. Leave them unselected if none apply.
            </p>

            <div className="sd-symptom-grid">
              {symptomOptions.map((symptom) => (
                <label
                  key={symptom}
                  className={`sd-symptom-option ${
                    selectedSymptoms.includes(symptom)
                      ? 'sd-symptom-selected'
                      : ''
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={selectedSymptoms.includes(symptom)}
                    onChange={() => toggleSymptom(symptom)}
                  />
                  <span className="sd-check-mark">
                    {selectedSymptoms.includes(symptom) ? '✓' : '+'}
                  </span>
                  {symptom}
                </label>
              ))}
            </div>
          </section>

          <section className="sd-panel">
            <div className="sd-panel-heading">
              <div>
                <p className="sd-eyebrow">03 · LIFESTYLE</p>
                <h2>Your everyday wellbeing</h2>
              </div>
              <span className="sd-heading-icon">☼</span>
            </div>

            <div className="sd-lifestyle-grid">
              <label>
                Sleep last night
                <select value={sleep} onChange={(event) => setSleep(event.target.value)}>
                  <option>Less than 4 hours</option>
                  <option>4–6 hours</option>
                  <option>7–9 hours</option>
                  <option>More than 9 hours</option>
                </select>
              </label>

              <label>
                Energy level
                <select value={energy} onChange={(event) => setEnergy(event.target.value)}>
                  <option>Very low</option>
                  <option>Low</option>
                  <option>Moderate</option>
                  <option>High</option>
                </select>
              </label>

              <label>
                Movement or exercise
                <select value={exercise} onChange={(event) => setExercise(event.target.value)}>
                  <option>No exercise</option>
                  <option>Light walk</option>
                  <option>Yoga or stretching</option>
                  <option>Moderate exercise</option>
                  <option>Intense exercise</option>
                </select>
              </label>
            </div>

            <label className="sd-notes-field">
              Personal notes
              <textarea
                rows={4}
                value={notes}
                onChange={(event) => setNotes(event.target.value)}
                placeholder="Anything else you noticed today? You can note food, stress, sleep, symptoms, or questions for your doctor."
              />
            </label>

            <div className="sd-form-footer">
              <p role="status">{message}</p>
              <button type="submit">♡ Save diary entry</button>
            </div>
          </section>
        </form>

        <section className="sd-history">
          <div className="sd-history-heading">
            <div>
              <p className="sd-eyebrow">YOUR PERSONAL RECORDS</p>
              <h2>Diary history</h2>
              <p className="sd-subtitle">
                Review the moods, symptoms, and lifestyle details you've recorded.
              </p>
            </div>
            <span className="sd-count">{records.length} entries</span>
          </div>

          {records.length === 0 ? (
            <div className="sd-empty">
              <span>♡</span>
              <h3>Your story starts here</h3>
              <p>
                Your saved diary entries will appear here. No previous
                records have been loaded.
              </p>
            </div>
          ) : (
            <div className="sd-record-list">
              {records.map((record) => (
                <article className="sd-record" key={record.id}>
                  <div className="sd-record-icon">♡</div>
                  <div className="sd-record-content">
                    <h3>
                      {new Date(`${record.entryDate}T12:00:00`).toLocaleDateString(
                        'en-IN',
                        { day: 'numeric', month: 'long', year: 'numeric' }
                      )}
                    </h3>

                    {record.mood && <p><strong>Mood:</strong> {record.mood}</p>}
                    {record.symptoms.length > 0 && (
                      <p><strong>Symptoms:</strong> {record.symptoms.join(', ')}</p>
                    )}
                    <p><strong>Sleep:</strong> {record.sleep}</p>
                    <p><strong>Energy:</strong> {record.energy}</p>
                    <p><strong>Movement:</strong> {record.exercise}</p>
                    {record.notes && <p><strong>Notes:</strong> {record.notes}</p>}
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        <footer className="sd-footer">
          SakhiCare · A personal space for cycle and wellness tracking.
          <span>Your diary supports reflection; it does not diagnose medical conditions.</span>
        </footer>
      </main>
    </div>
  )
}

function formatDate(date) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export default SymptomDiary
