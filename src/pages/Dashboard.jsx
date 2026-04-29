export default function Dashboard({ data, onDailyGoalChange }) {
  return (
    <div className="dashboard-page">
      <section className="dashboard-hero">
        <div>
          <p className="eyebrow">Performance overview</p>
          <h3>Study progress that reflects real usage</h3>
          <p className="hero-description">
            Track your focus streak, completion rate, and playlist momentum without leaving the app.
          </p>
        </div>

        <div className="goal-editor">
          <label htmlFor="daily-goal">Daily goal</label>
          <input
            id="daily-goal"
            type="number"
            min="10"
            step="5"
            value={data.dailyGoal}
            onChange={(event) => onDailyGoalChange(event.target.value)}
          />
          <span>minutes</span>
        </div>
      </section>

      <section className="stats-grid">
        <article className="metric-card accent">
          <span>Focus today</span>
          <strong>{data.todayMinutes} min</strong>
          <p>{data.goalProgress}% of your daily target</p>
        </article>
        <article className="metric-card">
          <span>Current streak</span>
          <strong>{data.streakDays} days</strong>
          <p>Keep at least one focused session alive each day.</p>
        </article>
        <article className="metric-card">
          <span>Average focus</span>
          <strong>{data.avgFocus}%</strong>
          <p>Live score from the focus engine.</p>
        </article>
        <article className="metric-card">
          <span>Completed lessons</span>
          <strong>{data.completedLessons}/{data.totalLessons}</strong>
          <p>{data.completedMinutes} of {data.totalEstimatedMinutes} estimated minutes finished.</p>
        </article>
      </section>

      <section className="dashboard-grid">
        <article className="panel-card">
          <div className="panel-header">
            <div>
              <p className="eyebrow">Playlist progress</p>
              <h4>Where your momentum is building</h4>
            </div>
          </div>

          <div className="progress-list">
            {data.playlistProgress.map((playlist) => {
              const percent = Math.round((playlist.completed / playlist.total) * 100) || 0

              return (
                <div key={playlist.name} className="progress-row">
                  <div className="progress-copy">
                    <strong>{playlist.name}</strong>
                    <span>{playlist.completed} of {playlist.total} lessons complete</span>
                  </div>
                  <div className="progress-track">
                    <div className="progress-fill" style={{ width: `${percent}%` }} />
                  </div>
                  <span className="progress-value">{percent}%</span>
                </div>
              )
            })}
          </div>
        </article>

        <article className="panel-card">
          <div className="panel-header">
            <div>
              <p className="eyebrow">Recent activity</p>
              <h4>Jump back into your latest lessons</h4>
            </div>
          </div>

          <div className="recent-list">
            {data.recentItems.length ? data.recentItems.map((item) => (
              <div key={item.id} className="recent-item">
                <div>
                  <strong>{item.title}</strong>
                  <span>{item.playlist || 'General'} • {item.estimatedMinutes || 18} min</span>
                </div>
                <span className="recent-tag">{item.type || 'General'}</span>
              </div>
            )) : (
              <div className="empty-inline">Your recent lesson history will appear here.</div>
            )}
          </div>
        </article>

        <article className="panel-card">
          <div className="panel-header">
            <div>
              <p className="eyebrow">Level snapshot</p>
              <h4>Gamified learning signals</h4>
            </div>
          </div>

          <div className="mini-stat-grid">
            <div>
              <strong>Lv {data.level}</strong>
              <span>Current level</span>
            </div>
            <div>
              <strong>{data.xp}</strong>
              <span>Total XP</span>
            </div>
            <div>
              <strong>{data.favoritesCount}</strong>
              <span>Favorites</span>
            </div>
            <div>
              <strong>{data.totalMinutes}</strong>
              <span>Total focus minutes</span>
            </div>
          </div>
        </article>
      </section>
    </div>
  )
}
