import { useMemo, useState } from 'react'
import Player from '../components/Player'
import PlaylistSidebar from '../components/PlaylistSidebar'
import NotesPanel from '../components/NotesPanel'
import FocusBrowser from '../components/FocusBrowser'

export default function Feed({
  content,
  currentItem,
  onSelect,
  personalNotes,
  onUpdateNotes,
  isTracking,
  onToggleTracking,
  favorites,
  completed,
  onToggleFavorite,
  onToggleComplete,
  todayMinutes,
  goalProgress,
  focusScore,
  focusStatus,
  streakDays,
  dailyGoal,
}) {
  const [viewMode, setViewMode] = useState('player')

  const favoriteCount = favorites.length
  const completedCount = completed.length

  const currentInsights = useMemo(() => {
    if (!currentItem) return []

    return [
      currentItem.playlist || 'General',
      currentItem.type || 'General',
      `${currentItem.estimatedMinutes || 18} min`,
      currentItem.author || 'LearnX',
    ]
  }, [currentItem])

  if (!currentItem) {
    return <div className="empty-state">Loading your learning workspace...</div>
  }

  const isFavorite = favorites.includes(currentItem.id)
  const isCompleted = completed.includes(currentItem.id)
  const summaryCards = [
    { label: 'Focus score', value: `${focusScore}%` },
    { label: 'Status', value: focusStatus },
    { label: 'Today', value: `${todayMinutes} min` },
    { label: 'Goal', value: `${dailyGoal} min` },
    { label: 'Saved', value: `${favoriteCount}` },
    { label: 'Streak', value: `${streakDays} days` },
  ]

  return (
    <div className="feed-layout">
      <section className="feed-hero course-shell">
        <div className="hero-copy">
          <p className="eyebrow">Current lesson</p>
          <h3>{currentItem.title}</h3>
          <p className="hero-description">
            LearnX combines course playback, distraction control, notes, and research inside one focused study flow.
          </p>
          <div className="hero-badges">
            {currentInsights.map((entry) => (
              <span key={entry}>{entry}</span>
            ))}
          </div>
        </div>

        <div className="hero-actions">
          <button className="action-btn primary" onClick={() => setViewMode('player')}>
            Open lesson
          </button>
          <button className="action-btn secondary" onClick={() => setViewMode('browser')}>
            Research mode
          </button>
          <button className="action-btn ghost" onClick={onToggleTracking}>
            Focus Mode {isTracking ? 'On' : 'Off'}
          </button>
        </div>
      </section>

      <section className="feed-summary-grid">
        {summaryCards.map((card) => (
          <article key={card.label} className="summary-surface">
            <span>{card.label}</span>
            <strong>{card.value}</strong>
          </article>
        ))}
      </section>

      <section className="feed-toolbar">
        <div className="mode-switch">
          <button
            className={viewMode === 'player' ? 'active' : ''}
            onClick={() => setViewMode('player')}
          >
            Course player
          </button>
          <button
            className={viewMode === 'browser' ? 'active' : ''}
            onClick={() => setViewMode('browser')}
          >
            Focus browser
          </button>
        </div>

        <div className="lesson-actions">
          <button
            className={isFavorite ? 'pill-btn active' : 'pill-btn'}
            onClick={() => onToggleFavorite(currentItem.id)}
          >
            {isFavorite ? 'Saved' : 'Save'}
          </button>
          <button
            className={isCompleted ? 'pill-btn active success' : 'pill-btn'}
            onClick={() => onToggleComplete(currentItem.id)}
          >
            {isCompleted ? 'Completed' : 'Mark Complete'}
          </button>
        </div>
      </section>

      {viewMode === 'player' ? (
        <section className="lesson-studio">
          <div className="lesson-media-grid">
            <div className="player-stage wide">
              <Player item={currentItem} />
            </div>
            <div className="library-panel curriculum-panel">
              <div className="curriculum-header">
                <p className="eyebrow">Curriculum</p>
                <h4>Course content</h4>
                <p>{completedCount} of {content.length} lessons completed</p>
              </div>
              <PlaylistSidebar
                content={content}
                currentItem={currentItem}
                onSelect={onSelect}
                favorites={favorites}
                completed={completed}
              />
            </div>
          </div>
          <div className="notes-panel full-span">
            <NotesPanel
              item={currentItem}
              userNotes={personalNotes}
              onUpdateNotes={onUpdateNotes}
            />
          </div>
        </section>
      ) : (
        <div className="browser-stage expanded">
          <FocusBrowser currentItem={currentItem} />
        </div>
      )}

      <section className="feed-check-grid">
        <div className="insight-card">
          <p className="eyebrow">Today&apos;s momentum</p>
          <div className="insight-stat">
            <strong>{todayMinutes} min</strong>
            <span>focused today</span>
          </div>
          <div className="goal-meter compact">
            <div className="goal-meter-bar" style={{ width: `${goalProgress}%` }} />
          </div>
          <p className="goal-caption">{goalProgress}% goal progress</p>
        </div>

        <div className="insight-card">
          <p className="eyebrow">Study checklist</p>
          <ul className="check-list">
            <li className={isTracking ? 'done' : ''}>Focus protection enabled</li>
            <li className={personalNotes ? 'done' : ''}>Personal notes captured</li>
            <li className={isFavorite ? 'done' : ''}>Lesson saved to favorites</li>
            <li className={isCompleted ? 'done' : ''}>Lesson marked complete</li>
          </ul>
        </div>
      </section>
    </div>
  )
}
