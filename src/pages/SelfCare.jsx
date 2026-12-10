
import { useState } from 'react'
import { Link } from 'react-router-dom'
import logo from '../assets/sakhicare-logo.png'
import './SelfCare.css'

const yogaItems = [
  {
    name: 'Gentle Hatha Yoga',
    type: 'Gentle movement',
    duration: '15–20 minutes',
    description: 'Beginner-friendly poses with slow, mindful breathing.',
    search: 'beginner gentle hatha yoga full body',
  },
  {
    name: 'Restorative Yoga',
    type: 'Relaxation',
    duration: '10–20 minutes',
    description: 'Supported, comfortable poses for winding down.',
    search: 'restorative yoga for beginners relaxation',
  },
  {
    name: 'Yoga for Beginners',
    type: 'Gentle movement',
    duration: '10–15 minutes',
    description: 'A simple starting point if you are new to yoga.',
    search: 'beginner yoga 15 minute full body',
  },
  {
    name: 'Breathing & Meditation',
    type: 'Relaxation',
    duration: '5–10 minutes',
    description: 'Slow breathing and a quiet moment for yourself.',
    search: 'guided breathing meditation beginners 5 minutes',
  },
]

const foodItems = [
  {
    name: 'Vegetable Moong Dal Chilla',
    category: 'Breakfast',
    time: '20 minutes',
    description: 'A savoury pancake with moong dal, onion, tomato and spinach.',
    ingredients: 'Soaked moong dal, onion, tomato, spinach, cumin and salt.',
    steps: 'Blend soaked dal with water and cumin. Mix in chopped vegetables. Spread on a warm pan and cook both sides.',
  },
  {
    name: 'Curd & Fruit Bowl',
    category: 'Breakfast',
    time: '5 minutes',
    description: 'Curd with fruit, nuts and seeds for a quick breakfast.',
    ingredients: 'Plain curd, guava or apple, a few nuts and ground seeds.',
    steps: 'Add chopped fruit to curd. Top with nuts and seeds. Choose unsweetened curd if preferred.',
  },
  {
    name: 'Sprouts Chaat',
    category: 'Snack',
    time: '10 minutes',
    description: 'A fresh, crunchy snack with lemon and vegetables.',
    ingredients: 'Cooked sprouts, cucumber, tomato, lemon, coriander and cumin.',
    steps: 'Use safely cooked sprouts. Mix with chopped vegetables, lemon juice, coriander and cumin.',
  },
  {
    name: 'Dal, Roti & Sabzi',
    category: 'Lunch or dinner',
    time: '25 minutes',
    description: 'A balanced, familiar meal with protein, vegetables and grains.',
    ingredients: 'Dal, roti, seasonal vegetables, oil and usual spices.',
    steps: 'Cook dal and seasonal sabzi. Serve with roti. Adjust portions to your appetite and needs.',
  },
  {
    name: 'Vegetable Poha with Peanuts',
    category: 'Breakfast',
    time: '15 minutes',
    description: 'A simple Indian breakfast with vegetables and peanuts.',
    ingredients: 'Poha, onion, peas, peanuts, mustard seeds, curry leaves and lemon.',
    steps: 'Rinse poha. Temper mustard seeds and curry leaves, cook onion and vegetables, then mix in poha and peanuts. Finish with lemon.',
  },
  {
    name: 'Paneer or Tofu Bhurji',
    category: 'Lunch or dinner',
    time: '15 minutes',
    description: 'A protein-containing dish with tomato, onion and spices.',
    ingredients: 'Paneer or tofu, onion, tomato, turmeric and cumin.',
    steps: 'Sauté onion and tomato with spices. Crumble in paneer or tofu and cook until hot. Serve with roti.',
  },
]

const seedGuides = [
  {
    title: 'Flaxseed',
    description: 'Provides fibre and plant-based omega-3 fat.',
  },
  {
    title: 'Pumpkin seeds',
    description: 'Provide protein, unsaturated fats and minerals.',
  },
  {
    title: 'Sesame seeds',
    description: 'Provide unsaturated fats, fibre and minerals.',
  },
  {
    title: 'Sunflower seeds',
    description: 'Provide vitamin E and unsaturated fats.',
  },
]

const checklistItems = [
  'Eat a balanced meal',
  'Drink water regularly',
  'Move or stretch comfortably',
  'Take a mindful breathing break',
  'Make time for adequate sleep',
]

function SelfCare() {
  const [filter, setFilter] = useState('All')
  const [favorites, setFavorites] = useState([])
  const [showFavorites, setShowFavorites] = useState(false)
  const [checkedItems, setCheckedItems] = useState([])
  const [seedNote, setSeedNote] = useState('')

  const today = new Date()
  const todayLabel = today.toLocaleDateString('en-IN', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  })

  const filteredFoods = foodItems.filter((food) => {
    const matchesFilter = filter === 'All' || food.category === filter
    const matchesFavorite = !showFavorites || favorites.includes(food.name)
    return matchesFilter && matchesFavorite
  })

  function toggleFavorite(name) {
    setFavorites((current) =>
      current.includes(name)
        ? current.filter((item) => item !== name)
        : [...current, name]
    )
  }

  function toggleChecklist(item) {
    setCheckedItems((current) =>
      current.includes(item)
        ? current.filter((value) => value !== item)
        : [...current, item]
    )
  }

  function openYogaSearch(search) {
    window.open(
      `https://www.youtube.com/results?search_query=${encodeURIComponent(search)}`,
      '_blank',
      'noopener,noreferrer'
    )
  }

  return (
    <div className="sc-dashboard selfcare-page">
      <aside className="sc-sidebar">
        <Link to="/dashboard" className="sc-brand">
          <img src={logo} alt="SakhiCare lotus logo" />
          <span>Sakhi<span>Care</span></span>
        </Link>

        <p className="sc-menu-label">YOUR SPACE</p>

        <nav className="sc-nav">
          <Link to="/dashboard" className="sc-nav-link">
            <span className="sc-nav-icon">⌂</span>
            <span>Dashboard</span>
          </Link>
          <Link to="/health-history" className="sc-nav-link">
            <span className="sc-nav-icon">♡</span>
            <span>Personal Health History</span>
          </Link>
          <Link to="/cycle-tracker" className="sc-nav-link">
            <span className="sc-nav-icon">▦</span>
            <span>Menstrual Cycle Tracker</span>
          </Link>
          <Link to="/symptom-diary" className="sc-nav-link">
            <span className="sc-nav-icon">☻</span>
            <span>Symptom & Lifestyle Diary</span>
          </Link>
          <Link to="/pcos-chatbot" className="sc-nav-link">
            <span className="sc-nav-icon">✿</span>
            <span>PCOS Care Chatbot</span>
          </Link>
          <Link to="/self-care" className="sc-nav-link sc-nav-active">
            <span className="sc-nav-icon">❧</span>
            <span>Home Remedies & Self-care</span>
          </Link>
        </nav>

        <div className="sc-sidebar-bottom">
          <div className="sc-sidebar-note">
            <span>♡</span>
            <p>Your journey, your pace.</p>
          </div>
          <Link to="/login" className="sc-logout">↪ Sign out</Link>
        </div>
      </aside>

      <main className="sc-main selfcare-main">
        <header className="sc-header">
          <div>
            <p className="sc-date-label">{todayLabel.toUpperCase()}</p>
            <h1>Your <em>self-care</em> space <span>✿</span></h1>
            <p className="sc-subtitle">
              Small, sustainable habits to support your everyday wellbeing.
            </p>
          </div>
          <div className="sc-profile-mark" aria-label="Wellness">♡</div>
        </header>

        <section className="sc-wellness-banner selfcare-banner">
          <div className="sc-banner-copy">
            <p className="sc-eyebrow">A GENTLER DAILY ROUTINE</p>
            <h2>Care for your body.<br /><em>Be kind to yourself.</em></h2>
            <p>
              Explore gentle movement, nourishing meals and small moments
              of rest at your own pace.
            </p>
            <a href="#daily-checklist" className="sc-banner-button">
              Start today's check-in <span>→</span>
            </a>
          </div>
          <div className="sc-banner-art" aria-hidden="true">
            <div className="sc-banner-sun" />
            <div className="sc-banner-orbit" />
            <img src={logo} alt="" />
            <span className="sc-banner-flower">✿</span>
            <span className="sc-banner-leaf">❧</span>
          </div>
        </section>

        <section className="selfcare-section" id="yoga">
          <div className="selfcare-heading">
            <div>
              <p className="sc-eyebrow">MOVE & BREATHE</p>
              <h2>Gentle yoga & relaxation</h2>
              <p>Choose a practice that feels comfortable for your body.</p>
            </div>
            <span className="selfcare-heading-icon">❀</span>
          </div>

          <div className="selfcare-yoga-grid">
            {yogaItems.map((item) => (
              <article className="selfcare-card yoga-card" key={item.name}>
                <div className="selfcare-card-top">
                  <span className="selfcare-icon">❋</span>
                  <span className="selfcare-pill">{item.duration}</span>
                </div>
                <p className="selfcare-category">{item.type}</p>
                <h3>{item.name}</h3>
                <p className="selfcare-description">{item.description}</p>
                <button
                  className="selfcare-outline-button"
                  type="button"
                  onClick={() => openYogaSearch(item.search)}
                >
                  Find videos on YouTube ↗
                </button>
              </article>
            ))}
          </div>

          <p className="selfcare-note">
            YouTube links open search results, not medically reviewed
            recommendations. Choose a qualified instructor, start gently,
            and stop if a movement causes pain, dizziness or discomfort.
          </p>
        </section>

        <section className="selfcare-section" id="seed-cycling">
          <div className="selfcare-heading">
            <div>
              <p className="sc-eyebrow">FOOD & NUTRITION</p>
              <h2>Seed cycling explained</h2>
              <p>A food practice you can explore without pressure.</p>
            </div>
            <span className="selfcare-heading-icon">✿</span>
          </div>

          <div className="seed-intro">
            <h3>What is seed cycling?</h3>
            <p>
              Seed cycling is a popular practice of eating different seeds
              during different parts of the menstrual cycle. Some people
              use flax and pumpkin seeds in the first half and sesame and
              sunflower seeds in the second half.
            </p>
            <p>
              <strong>Important:</strong> Evidence that seed cycling
              regulates periods or treats PCOS is still limited. It is
              optional, not a replacement for prescribed treatment, and
              you do not need a perfectly regular cycle to eat these foods.
            </p>
          </div>

          <div className="seed-grid">
            {seedGuides.map((seed, index) => (
              <article className="seed-card" key={seed.title}>
                <span className="seed-number">0{index + 1}</span>
                <h3>{seed.title}</h3>
                <p>{seed.description}</p>
                <span className="seed-food-label">Food idea, not a cure</span>
              </article>
            ))}
          </div>

          <div className="seed-note-card">
            <div>
              <h3>Cycles irregular or unsure of your phase?</h3>
              <p>
                You can simply include a variety of seeds in meals whenever
                you like. There is no established need to follow a phase
                schedule, and no guarantee it will change your hormones.
              </p>
            </div>
            <span>♡</span>
          </div>
          <label className="seed-personal-note">
            My optional seed or nutrition note
            <textarea
              rows={2}
              value={seedNote}
              onChange={(event) => setSeedNote(event.target.value)}
              placeholder="e.g. Add ground flaxseed to breakfast..."
            />
          </label>
          <p className="selfcare-note">
            This note is only held in the current page session; it is not
            saved to your account yet.
          </p>
        </section>

        <section className="selfcare-section" id="food">
          <div className="selfcare-heading">
            <div>
              <p className="sc-eyebrow">EVERYDAY NOURISHMENT</p>
              <h2>Healthy food & easy recipes</h2>
              <p>Simple, familiar meal ideas with everyday ingredients.</p>
            </div>
            <button
              type="button"
              className={`selfcare-favorite-filter ${showFavorites ? 'selected' : ''}`}
              onClick={() => setShowFavorites((value) => !value)}
            >
              {showFavorites ? '♥ Showing favourites' : '♡ My favourites'}
            </button>
          </div>

          <div className="selfcare-filters">
            {['All', 'Breakfast', 'Snack', 'Lunch or dinner'].map((category) => (
              <button
                type="button"
                key={category}
                className={`selfcare-filter ${filter === category ? 'active' : ''}`}
                onClick={() => setFilter(category)}
              >
                {category}
              </button>
            ))}
          </div>

          {filteredFoods.length === 0 ? (
            <div className="selfcare-empty">
              <span>♡</span>
              <h3>No recipes in this selection</h3>
              <p>Try another category or remove the favourites filter.</p>
            </div>
          ) : (
            <div className="selfcare-food-grid">
              {filteredFoods.map((food) => {
                const isFavorite = favorites.includes(food.name)

                return (
                  <article className="selfcare-card recipe-card" key={food.name}>
                    <div className="recipe-card-top">
                      <span className="selfcare-pill">{food.time}</span>
                      <button
                        type="button"
                        className={`selfcare-heart ${isFavorite ? 'saved' : ''}`}
                        aria-label={isFavorite ? 'Remove favourite' : 'Add favourite'}
                        onClick={() => toggleFavorite(food.name)}
                      >
                        {isFavorite ? '♥' : '♡'}
                      </button>
                    </div>
                    <p className="selfcare-category">{food.category}</p>
                    <h3>{food.name}</h3>
                    <p className="selfcare-description">{food.description}</p>
                    <details className="recipe-details">
                      <summary>View ingredients & recipe</summary>
                      <p><strong>Ingredients</strong></p>
                      <p>{food.ingredients}</p>
                      <p><strong>Method</strong></p>
                      <p>{food.steps}</p>
                    </details>
                  </article>
                )
              })}
            </div>
          )}

          <p className="selfcare-note">
            There is no single required PCOS diet. Aim for varied, balanced
            meals that suit your culture, budget, appetite and health needs.
          </p>
        </section>

        <section className="selfcare-section" id="daily-checklist">
          <div className="selfcare-heading">
            <div>
              <p className="sc-eyebrow">ONE DAY AT A TIME</p>
              <h2>Your daily self-care checklist</h2>
              <p>Choose what feels realistic today. Every small step counts.</p>
            </div>
            <span className="selfcare-heading-icon">♡</span>
          </div>

          <div className="selfcare-checklist-card">
            <div className="selfcare-progress-row">
              <div>
                <h3>Today's gentle goals</h3>
                <p>{checkedItems.length} of {checklistItems.length} completed</p>
              </div>
              <div className="selfcare-progress-track">
                <div
                  className="selfcare-progress-fill"
                  style={{
                    width: `${(checkedItems.length / checklistItems.length) * 100}%`,
                  }}
                />
              </div>
            </div>

            <div className="selfcare-checklist">
              {checklistItems.map((item) => (
                <label
                  className={`selfcare-check-item ${checkedItems.includes(item) ? 'completed' : ''}`}
                  key={item}
                >
                  <input
                    type="checkbox"
                    checked={checkedItems.includes(item)}
                    onChange={() => toggleChecklist(item)}
                  />
                  <span className="selfcare-custom-check">
                    {checkedItems.includes(item) ? '✓' : ''}
                  </span>
                  <span>{item}</span>
                </label>
              ))}
            </div>

            <button
              type="button"
              className="selfcare-reset-button"
              onClick={() => setCheckedItems([])}
            >
              Reset checklist
            </button>
          </div>
        </section>

        <section className="selfcare-reminder">
          <span>♡</span>
          <div>
            <h3>A gentle reminder</h3>
            <p>
              Yoga, food choices and relaxation can support general
              wellbeing, but they do not cure PCOS. Keep medical appointments
              and follow your clinician's advice, especially for prolonged
              absent periods, persistent irregular bleeding or severe pain.
            </p>
          </div>
        </section>

        <footer className="sc-footer">
          SakhiCare · A personal space for cycle and wellness tracking.
          <span>Educational support, not a medical diagnosis.</span>
        </footer>
      </main>
    </div>
  )
}

export default SelfCare
