import { useEffect, useMemo, useState } from 'react'
import './App.css'

import Feed from './pages/Feed'
import Dashboard from './pages/Dashboard'
import Admin from './pages/Admin'

import FocusEngine from './components/FocusEngine'
import ExtensionCheck from './components/ExtensionCheck'
import PinModal from './components/PinModal'
import { seedContent } from './data/seedContent'

const CONTENT_STORAGE_KEY = 'learnx-content'
const NOTES_STORAGE_KEY = 'learnx-user-notes-by-item'
const STATE_STORAGE_KEY = 'learnx-learning-state'

const DEFAULT_LEARNING_STATE = {
  favorites: [],
  completed: [],
  recent: [],
  totalFocusMinutes: 0,
  focusHistory: [],
  dailyGoal: 45,
}

function normalizeContent(items) {
  return items.map((item, index) => ({
    estimatedMinutes: 18,
    source: 'youtube',
    author: 'LearnX',
    ...item,
    id: item.id || `${Date.now()}-${index}`,
    notes: Array.isArray(item.notes) ? item.notes : [],
  }))
}

function clampScore(score) {
  return Math.max(0, Math.min(100, Math.round(score)))
}

function buildTodayKey() {
  return new Date().toISOString().slice(0, 10)
}

function getStreakDays(focusHistory) {
  if (!focusHistory.length) return 0

  const uniqueDays = [...new Set(focusHistory.map(entry => entry.date))].sort().reverse()
  let streak = 0
  const current = new Date()

  for (let offset = 0; offset < uniqueDays.length; offset += 1) {
    const compare = new Date(current)
    compare.setDate(compare.getDate() - offset)
    const compareKey = compare.toISOString().slice(0, 10)

    if (uniqueDays[offset] === compareKey) {
      streak += 1
    } else if (offset === 0 && uniqueDays[offset] !== compareKey) {
      const yesterday = new Date(current)
      yesterday.setDate(yesterday.getDate() - 1)
      if (uniqueDays[offset] !== yesterday.toISOString().slice(0, 10)) {
        return 0
      }
      current.setDate(current.getDate() - 1)
      offset -= 1
    } else {
      break
    }
  }

  return streak
}

function App() {
  const [content, setContent] = useState(() => {
    const storedContent = localStorage.getItem(CONTENT_STORAGE_KEY)
    return normalizeContent(storedContent ? JSON.parse(storedContent) : seedContent)
  })
  const [activeTab, setActiveTab] = useState('feed')
  const [currentItemId, setCurrentItemId] = useState(() => content[0]?.id || null)
  const [notesByItem, setNotesByItem] = useState(() => {
    const storedNotes = localStorage.getItem(NOTES_STORAGE_KEY)
    return storedNotes ? JSON.parse(storedNotes) : {}
  })
  const [learningState, setLearningState] = useState(() => {
    const storedState = localStorage.getItem(STATE_STORAGE_KEY)
    return storedState ? { ...DEFAULT_LEARNING_STATE, ...JSON.parse(storedState) } : DEFAULT_LEARNING_STATE
  })
  const [isTracking, setIsTracking] = useState(true)
  const [status, setStatus] = useState('PAUSED')
  const [focusScore, setFocusScore] = useState(100)
  const [xp, setXp] = useState(0)
  const [showPinModal, setShowPinModal] = useState(false)

  const level = Math.floor(xp / 500) + 1
  const focusLabel = isTracking ? status : 'AI OFF'

  useEffect(() => {
    if (!content.length) return
    localStorage.setItem(CONTENT_STORAGE_KEY, JSON.stringify(content))
  }, [content])

  useEffect(() => {
    localStorage.setItem(NOTES_STORAGE_KEY, JSON.stringify(notesByItem))
  }, [notesByItem])

  useEffect(() => {
    localStorage.setItem(STATE_STORAGE_KEY, JSON.stringify(learningState))
  }, [learningState])

  useEffect(() => {
    if (!isTracking) return undefined

    const interval = window.setInterval(() => {
      const today = buildTodayKey()
      setLearningState(previous => {
        const existing = previous.focusHistory.find(entry => entry.date === today)
        const nextHistory = existing
          ? previous.focusHistory.map(entry => (
              entry.date === today
                ? { ...entry, minutes: entry.minutes + 1 }
                : entry
            ))
          : [...previous.focusHistory, { date: today, minutes: 1 }]

        return {
          ...previous,
          totalFocusMinutes: previous.totalFocusMinutes + 1,
          focusHistory: nextHistory,
        }
      })
    }, 60000)

    return () => window.clearInterval(interval)
  }, [isTracking])

  useEffect(() => {
    window.postMessage({
      type: 'LEARNX_STATUS_UPDATE',
      status: isTracking ? status : 'FOCUSED',
    }, '*')
  }, [isTracking, status])

  const currentItem = useMemo(() => (
    content.find(item => item.id === currentItemId) || content[0] || null
  ), [content, currentItemId])

  const currentPersonalNotes = currentItem ? notesByItem[currentItem.id] || '' : ''

  const totalEstimatedMinutes = useMemo(
    () => content.reduce((sum, item) => sum + (Number(item.estimatedMinutes) || 0), 0),
    [content],
  )

  const completedMinutes = useMemo(
    () => content
      .filter(item => learningState.completed.includes(item.id))
      .reduce((sum, item) => sum + (Number(item.estimatedMinutes) || 0), 0),
    [content, learningState.completed],
  )

  const playlistProgress = useMemo(() => {
    const groups = content.reduce((acc, item) => {
      const key = item.playlist || 'General'
      if (!acc[key]) {
        acc[key] = { total: 0, completed: 0 }
      }
      acc[key].total += 1
      if (learningState.completed.includes(item.id)) {
        acc[key].completed += 1
      }
      return acc
    }, {})

    return Object.entries(groups)
      .map(([name, values]) => ({ name, ...values }))
      .sort((a, b) => b.total - a.total)
  }, [content, learningState.completed])

  const recentItems = useMemo(
    () => learningState.recent
      .map(id => content.find(item => item.id === id))
      .filter(Boolean)
      .slice(0, 4),
    [content, learningState.recent],
  )

  const todayKey = buildTodayKey()
  const todayMinutes = learningState.focusHistory.find(entry => entry.date === todayKey)?.minutes || 0
  const streakDays = getStreakDays(learningState.focusHistory)
  const goalProgress = Math.min(100, Math.round((todayMinutes / learningState.dailyGoal) * 100))

  const dashboardData = {
    level,
    xp,
    avgFocus: clampScore(focusScore),
    totalMinutes: learningState.totalFocusMinutes,
    todayMinutes,
    streakDays,
    completedLessons: learningState.completed.length,
    totalLessons: content.length,
    totalEstimatedMinutes,
    completedMinutes,
    favoritesCount: learningState.favorites.length,
    goalProgress,
    dailyGoal: learningState.dailyGoal,
    playlistProgress,
    recentItems,
  }

  const sessionCards = [
    { label: 'Focus state', value: focusLabel, tone: status },
    { label: 'Live focus', value: `${clampScore(focusScore)}%` },
    { label: 'Study streak', value: `${streakDays} days` },
    { label: 'Goal progress', value: `${goalProgress}%` },
  ]

  const handleSelectItem = (item) => {
    setCurrentItemId(item.id)
    setLearningState(previous => ({
      ...previous,
      recent: [item.id, ...previous.recent.filter(id => id !== item.id)].slice(0, 8),
    }))
  }

  const handleNoteUpdate = (text) => {
    if (!currentItem) return
    setNotesByItem(previous => ({ ...previous, [currentItem.id]: text }))
  }

  const toggleListMembership = (key, itemId) => {
    setLearningState(previous => {
      const exists = previous[key].includes(itemId)
      return {
        ...previous,
        [key]: exists
          ? previous[key].filter(id => id !== itemId)
          : [...previous[key], itemId],
      }
    })
  }

  const handleSaveContent = (updatedContent) => {
    const normalized = normalizeContent(updatedContent)
    setContent(normalized)
    setCurrentItemId(previous => normalized.find(item => item.id === previous)?.id || normalized[0]?.id || null)
  }

  const handleDailyGoalChange = (minutes) => {
    const safeMinutes = Number(minutes)
    if (!Number.isFinite(safeMinutes) || safeMinutes < 10) return
    setLearningState(previous => ({ ...previous, dailyGoal: safeMinutes }))
  }

  const handleToggleTracking = () => {
    if (isTracking) {
      setShowPinModal(true)
    } else {
      setIsTracking(true)
    }
  }

  return (
    <ExtensionCheck>
      <div className="app-shell">
        {showPinModal && (
          <PinModal
            onClose={() => setShowPinModal(false)}
            onUnlock={() => {
              setIsTracking(false)
              setShowPinModal(false)
            }}
          />
        )}

        <aside className="app-sidebar">
          <div className="brand-block">
            <p className="brand-kicker">Deep work learning cockpit</p>
            <h1>LearnX Focus</h1>
            <span>Study, track, and retain with one focused workspace.</span>
          </div>

          <nav className="nav-stack">
            <button
              className={activeTab === 'feed' ? 'nav-link active' : 'nav-link'}
              onClick={() => setActiveTab('feed')}
            >
              <strong>Feed</strong>
              <span>Player, notes, and browser workspace</span>
            </button>
            <button
              className={activeTab === 'dashboard' ? 'nav-link active' : 'nav-link'}
              onClick={() => setActiveTab('dashboard')}
            >
              <strong>Dashboard</strong>
              <span>Goals, streaks, and playlist progress</span>
            </button>
            <button
              className={activeTab === 'admin' ? 'nav-link active' : 'nav-link'}
              onClick={() => setActiveTab('admin')}
            >
              <strong>Admin</strong>
              <span>Grow your library and tune study data</span>
            </button>
          </nav>

          <div className="sidebar-summary">
            <div className="summary-chip">
              <span>Today</span>
              <strong>{todayMinutes} min</strong>
            </div>
            <div className="summary-chip">
              <span>Goal</span>
              <strong>{learningState.dailyGoal} min</strong>
            </div>
            <div className="summary-chip">
              <span>Favorites</span>
              <strong>{learningState.favorites.length}</strong>
            </div>
          </div>
        </aside>

        <main className="main-stage">
          <header className="topbar">
            <div>
              <p className="eyebrow">LearnX Workspace</p>
              <h2>{activeTab === 'feed' ? 'Study like a real course platform' : activeTab === 'dashboard' ? 'Performance overview' : 'Library management'}</h2>
            </div>

            <div className="topbar-actions">
              <div className={`tracking-pill ${isTracking ? 'live' : 'idle'}`} onClick={handleToggleTracking} role="button" tabIndex={0} onKeyDown={(event) => event.key === 'Enter' && handleToggleTracking()}>
                <span className="tracking-dot" />
                Focus Mode {isTracking ? 'On' : 'Off'}
              </div>
              <div className="level-pill">
                <span>Level {level}</span>
                <strong>{xp} XP</strong>
              </div>
            </div>
          </header>

          <section className="session-strip">
            {sessionCards.map((card) => (
              <article key={card.label} className={card.tone ? `session-card ${card.tone}` : 'session-card'}>
                <span>{card.label}</span>
                <strong>{card.value}</strong>
              </article>
            ))}
          </section>

          <section className="content-area">
            {activeTab === 'feed' && (
              <Feed
                content={content}
                currentItem={currentItem}
                onSelect={handleSelectItem}
                personalNotes={currentPersonalNotes}
                onUpdateNotes={handleNoteUpdate}
                isTracking={isTracking}
                onToggleTracking={handleToggleTracking}
                favorites={learningState.favorites}
                completed={learningState.completed}
                onToggleFavorite={(itemId) => toggleListMembership('favorites', itemId)}
                onToggleComplete={(itemId) => toggleListMembership('completed', itemId)}
                todayMinutes={todayMinutes}
                goalProgress={goalProgress}
                focusScore={clampScore(focusScore)}
                focusStatus={focusLabel}
                streakDays={streakDays}
                dailyGoal={learningState.dailyGoal}
              />
            )}

            {activeTab === 'dashboard' && (
              <Dashboard
                data={dashboardData}
                onDailyGoalChange={handleDailyGoalChange}
              />
            )}

            {activeTab === 'admin' && (
              <Admin
                content={content}
                onSave={handleSaveContent}
              />
            )}
          </section>
        </main>

        <FocusEngine
          isTracking={isTracking}
          onStatusChange={setStatus}
          onScoreChange={(score) => {
            setFocusScore(score)
            if (score > 70 && isTracking) {
              setXp(previous => previous + 1)
            }
          }}
        />
      </div>
    </ExtensionCheck>
  )
}

export default App
