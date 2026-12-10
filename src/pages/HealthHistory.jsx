
import { useState } from 'react'
import { Link } from 'react-router-dom'
import logo from '../assets/sakhicare-logo.png'
import './Dashboard.css'
import './HealthHistory.css'

const menuItems = [
  { icon: '⌂', label: 'Dashboard', path: '/dashboard' },
  { icon: '♡', label: 'Personal Health History', path: '/health-history' },
  { icon: '▦', label: 'Menstrual Cycle Tracker', path: '/cycle-tracker' },
  { icon: '☻', label: 'Symptom & Lifestyle Diary', path: '/symptom-diary' },
  { icon: '✿', label: 'PCOS Care Chatbot', path: '/pcos-chatbot' },
  { icon: '❧', label: 'Home Remedies & Self-care', path: '/self-care' },
]

function HealthHistory() {
  const [diagnosis, setDiagnosis] = useState('')
  const [diagnosisDate, setDiagnosisDate] = useState('')
  const [medication, setMedication] = useState('')
  const [symptoms, setSymptoms] = useState('')
  const [reportDetails, setReportDetails] = useState('')
  const [visitDate, setVisitDate] = useState('')
  const [doctorNotes, setDoctorNotes] = useState('')
  const [records, setRecords] = useState([])
  const [message, setMessage] = useState('')

  const today = new Date()
  const todayString = [
    today.getFullYear(),
    String(today.getMonth() + 1).padStart(2, '0'),
    String(today.getDate()).padStart(2, '0'),
  ].join('-')

  function handleSubmit(event) {
    event.preventDefault()

    const hasDetails = [
      diagnosis,
      diagnosisDate,
      medication,
      symptoms,
      reportDetails,
      visitDate,
      doctorNotes,
    ].some((value) => value.trim())

    if (!hasDetails) {
      setMessage('Please enter at least one health detail.')
      return
    }

    const newRecord = {
      id: Date.now(),
      diagnosis,
      diagnosisDate,
      medication,
      symptoms,
      reportDetails,
      visitDate,
      doctorNotes,
      createdAt: todayString,
    }

    setRecords((previous) => [newRecord, ...previous])
    setDiagnosis('')
    setDiagnosisDate('')
    setMedication('')
    setSymptoms('')
    setReportDetails('')
    setVisitDate('')
    setDoctorNotes('')
    setMessage('Your health entry has been added for this session.')
  }

  function formatDate(dateString) {
    if (!dateString) return 'Not recorded'

    return new Date(`${dateString}T12:00:00`).toLocaleDateString(
      'en-IN',
      {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      },
    )
  }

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
              className={`sc-nav-link ${
                index === 1 ? 'sc-nav-active' : ''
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
          <Link to="/login" className="sc-logout">
            ↪ Sign out
          </Link>
        </div>
      </aside>

      <main className="sc-main sh-main">
        <header className="sc-header sh-header">
          <div>
            <p className="sc-date-label">
              YOUR PERSONAL WELLNESS RECORDS
            </p>
            <h1>
              Personal Health <em>History</em> <span>✿</span>
            </h1>
            <p className="sc-subtitle">
              Your health story, thoughtfully organised in one place.
            </p>
          </div>

          <div className="sc-profile-mark" aria-label="Health history">
            ♡
          </div>
        </header>

        <section className="sh-banner">
          <div className="sh-banner-copy">
            <p className="sc-eyebrow">YOUR HEALTH JOURNEY</p>
            <h2>
              Your story matters.
              <br />
              <em>Every detail counts.</em>
            </h2>
            <p>
              Keep track of health information, treatments, symptoms and
              appointments to help you prepare for conversations with
              your healthcare professional.
            </p>
          </div>

          <div className="sh-banner-art" aria-hidden="true">
            <div className="sh-art-circle" />
            <span>♡</span>
            <span>✿</span>
          </div>
        </section>

        <section className="sh-overview">
          <article className="sh-overview-card sh-overview-pink">
            <span className="sh-overview-icon">♡</span>
            <div>
              <p>Health entries</p>
              <h3>{records.length}</h3>
              <span>Added this session</span>
            </div>
          </article>

          <article className="sh-overview-card sh-overview-peach">
            <span className="sh-overview-icon">✿</span>
            <div>
              <p>Diagnosis recorded</p>
              <h3>{diagnosis ? 'Yes' : '—'}</h3>
              <span>
                {diagnosis || 'No diagnosis entered'}
              </span>
            </div>
          </article>

          <article className="sh-overview-card sh-overview-lilac">
            <span className="sh-overview-icon">◷</span>
            <div>
              <p>Last doctor visit</p>
              <h3 className="sh-visit-value">
                {visitDate ? formatDate(visitDate) : '—'}
              </h3>
              <span>Based on the current form</span>
            </div>
          </article>
        </section>

        <section className="sc-panel sh-form-panel">
          <div className="sc-panel-heading">
            <div>
              <p className="sc-eyebrow">YOUR PERSONAL RECORDS</p>
              <h2>Add health information</h2>
            </div>
            <span className="sh-panel-mark">♡</span>
          </div>

          <p className="sh-form-intro">
            Fill in the details you know. You can leave any field blank
            if it does not apply to you.
          </p>

          <form className="sh-form" onSubmit={handleSubmit}>
            <section className="sh-form-section">
              <div className="sh-section-title">
                <span>01</span>
                <div>
                  <h3>Diagnosis details</h3>
                  <p>Record information shared by your doctor.</p>
                </div>
              </div>

              <div className="sh-fields">
                <label>
                  Diagnosis or condition
                  <input
                    type="text"
                    value={diagnosis}
                    onChange={(event) =>
                      setDiagnosis(event.target.value)
                    }
                    placeholder="e.g. PCOS"
                  />
                </label>

                <label>
                  Diagnosis date
                  <input
                    type="date"
                    max={todayString}
                    value={diagnosisDate}
                    onChange={(event) =>
                      setDiagnosisDate(event.target.value)
                    }
                    onClick={(event) => {
                      if (event.currentTarget.showPicker) {
                        event.currentTarget.showPicker()
                      }
                    }}
                  />
                </label>
              </div>
            </section>

            <section className="sh-form-section">
              <div className="sh-section-title">
                <span>02</span>
                <div>
                  <h3>Medications & supplements</h3>
                  <p>Keep a note of treatments you have been advised to take.</p>
                </div>
              </div>

              <label>
                Medication details
                <textarea
                  rows={3}
                  value={medication}
                  onChange={(event) =>
                    setMedication(event.target.value)
                  }
                  placeholder="Names, prescribed instructions or supplements..."
                />
              </label>
            </section>

            <section className="sh-form-section">
              <div className="sh-section-title">
                <span>03</span>
                <div>
                  <h3>Previous symptoms</h3>
                  <p>Record symptoms and any patterns you have noticed.</p>
                </div>
              </div>

              <label>
                Symptoms and details
                <textarea
                  rows={3}
                  value={symptoms}
                  onChange={(event) =>
                    setSymptoms(event.target.value)
                  }
                  placeholder="e.g. acne, irregular periods, cramps or tiredness..."
                />
              </label>
            </section>

            <section className="sh-form-section">
              <div className="sh-section-title">
                <span>04</span>
                <div>
                  <h3>Medical reports</h3>
                  <p>Note report names and important findings for reference.</p>
                </div>
              </div>

              <label>
                Report details
                <textarea
                  rows={3}
                  value={reportDetails}
                  onChange={(event) =>
                    setReportDetails(event.target.value)
                  }
                  placeholder="Report name, date and findings as provided by your clinician..."
                />
              </label>
              <p className="sh-field-hint">
                This field stores written notes only. File uploads are not
                enabled yet.
              </p>
            </section>

            <section className="sh-form-section">
              <div className="sh-section-title">
                <span>05</span>
                <div>
                  <h3>Doctor visits & notes</h3>
                  <p>Remember appointment details and questions for your next visit.</p>
                </div>
              </div>

              <div className="sh-fields">
                <label>
                  Visit date
                  <input
                    type="date"
                    max={todayString}
                    value={visitDate}
                    onChange={(event) =>
                      setVisitDate(event.target.value)
                    }
                    onClick={(event) => {
                      if (event.currentTarget.showPicker) {
                        event.currentTarget.showPicker()
                      }
                    }}
                  />
                </label>
              </div>

              <label>
                Visit notes
                <textarea
                  rows={4}
                  value={doctorNotes}
                  onChange={(event) =>
                    setDoctorNotes(event.target.value)
                  }
                  placeholder="Doctor's advice, follow-up plan or questions to ask..."
                />
              </label>
            </section>

            <div className="sh-form-footer">
              <p role="status">{message}</p>
              <button type="submit">＋ Save health entry</button>
            </div>
          </form>
        </section>

        <section className="sc-panel sh-timeline-panel">
          <div className="sc-panel-heading">
            <div>
              <p className="sc-eyebrow">YOUR PERSONAL RECORDS</p>
              <h2>Health history timeline</h2>
            </div>
            <span className="sh-entry-count">
              {records.length} entries
            </span>
          </div>

          <p className="sh-form-intro">
            Your health entries will appear here in the order they were added.
          </p>

          {records.length === 0 ? (
            <div className="sh-empty">
              <span>♡</span>
              <h3>Your story starts here</h3>
              <p>
                No health entries yet. Add your first entry above to begin
                building your personal timeline.
              </p>
            </div>
          ) : (
            <div className="sh-timeline">
              {records.map((record) => (
                <article className="sh-timeline-item" key={record.id}>
                  <div className="sh-timeline-marker" />
                  <div className="sh-timeline-card">
                    <p className="sh-record-date">
                      Entry added {formatDate(record.createdAt)}
                    </p>

                    {record.diagnosis && (
                      <div className="sh-record-field">
                        <strong>Diagnosis</strong>
                        <p>{record.diagnosis}</p>
                      </div>
                    )}

                    {record.diagnosisDate && (
                      <div className="sh-record-field">
                        <strong>Diagnosis date</strong>
                        <p>{formatDate(record.diagnosisDate)}</p>
                      </div>
                    )}

                    {record.medication && (
                      <div className="sh-record-field">
                        <strong>Medications & supplements</strong>
                        <p>{record.medication}</p>
                      </div>
                    )}

                    {record.symptoms && (
                      <div className="sh-record-field">
                        <strong>Previous symptoms</strong>
                        <p>{record.symptoms}</p>
                      </div>
                    )}

                    {record.reportDetails && (
                      <div className="sh-record-field">
                        <strong>Medical reports</strong>
                        <p>{record.reportDetails}</p>
                      </div>
                    )}

                    {record.visitDate && (
                      <div className="sh-record-field">
                        <strong>Doctor visit</strong>
                        <p>{formatDate(record.visitDate)}</p>
                      </div>
                    )}

                    {record.doctorNotes && (
                      <div className="sh-record-field">
                        <strong>Doctor notes</strong>
                        <p>{record.doctorNotes}</p>
                      </div>
                    )}
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        <footer className="sc-footer sh-footer">
          <span>
            SakhiCare · A personal space for your health journey.
          </span>
          <span>
            Educational support, not a medical diagnosis.
          </span>
        </footer>
      </main>
    </div>
  )
}

export default HealthHistory
