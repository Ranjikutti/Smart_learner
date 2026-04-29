import { useMemo, useState } from 'react'

export default function Admin({ content, onSave }) {
  const [formData, setFormData] = useState({
    title: '',
    url: '',
    playlist: '',
    type: '',
    author: '',
    estimatedMinutes: 18,
    notes: '',
  })

  const libraryStats = useMemo(() => {
    const playlists = new Set(content.map(item => item.playlist || 'General'))
    const categories = new Set(content.map(item => item.type || 'General'))
    return {
      lessons: content.length,
      playlists: playlists.size,
      categories: categories.size,
    }
  }, [content])

  const handleChange = (event) => {
    const { name, value } = event.target
    setFormData(previous => ({ ...previous, [name]: value }))
  }

  const addContent = () => {
    if (!formData.title.trim() || !formData.url.trim()) {
      window.alert('Please enter at least a title and a lesson URL.')
      return
    }

    const notesArray = formData.notes
      .split('\n')
      .map(note => note.trim())
      .filter(Boolean)

    const newItem = {
      id: `${Date.now()}`,
      title: formData.title.trim(),
      url: formData.url.trim(),
      playlist: formData.playlist.trim() || 'General',
      type: formData.type.trim() || 'General',
      author: formData.author.trim() || 'LearnX Admin',
      estimatedMinutes: Number(formData.estimatedMinutes) || 18,
      source: 'youtube',
      notes: notesArray.length ? notesArray : ['No study notes added for this lesson yet.'],
    }

    onSave([newItem, ...content])
    setFormData({
      title: '',
      url: '',
      playlist: '',
      type: '',
      author: '',
      estimatedMinutes: 18,
      notes: '',
    })
    window.alert('Lesson added to your library.')
  }

  return (
    <div className="admin-page">
      <section className="dashboard-hero">
        <div>
          <p className="eyebrow">Library control room</p>
          <h3>Add cleaner lesson data to make the whole app smarter</h3>
          <p className="hero-description">
            Estimated minutes, categories, and richer notes now feed the dashboard and study flow.
          </p>
        </div>

        <div className="mini-stat-grid compact">
          <div>
            <strong>{libraryStats.lessons}</strong>
            <span>Lessons</span>
          </div>
          <div>
            <strong>{libraryStats.playlists}</strong>
            <span>Playlists</span>
          </div>
          <div>
            <strong>{libraryStats.categories}</strong>
            <span>Categories</span>
          </div>
        </div>
      </section>

      <section className="admin-grid">
        <article className="panel-card">
          <div className="panel-header">
            <div>
              <p className="eyebrow">New lesson</p>
              <h4>Fill out the core lesson metadata</h4>
            </div>
          </div>

          <div className="admin-form">
            <div className="form-group">
              <label htmlFor="title">Lesson title</label>
              <input
                id="title"
                name="title"
                placeholder="Advanced React patterns"
                value={formData.title}
                onChange={handleChange}
              />
            </div>

            <div className="form-group">
              <label htmlFor="url">Lesson URL</label>
              <input
                id="url"
                name="url"
                placeholder="https://www.youtube.com/watch?v=..."
                value={formData.url}
                onChange={handleChange}
              />
            </div>

            <div className="row">
              <div className="form-group half">
                <label htmlFor="playlist">Playlist</label>
                <input
                  id="playlist"
                  name="playlist"
                  placeholder="Frontend Systems"
                  value={formData.playlist}
                  onChange={handleChange}
                />
              </div>
              <div className="form-group half">
                <label htmlFor="type">Category</label>
                <input
                  id="type"
                  name="type"
                  placeholder="Coding"
                  value={formData.type}
                  onChange={handleChange}
                />
              </div>
            </div>

            <div className="row">
              <div className="form-group half">
                <label htmlFor="author">Author</label>
                <input
                  id="author"
                  name="author"
                  placeholder="Fireship"
                  value={formData.author}
                  onChange={handleChange}
                />
              </div>
              <div className="form-group half">
                <label htmlFor="estimatedMinutes">Estimated minutes</label>
                <input
                  id="estimatedMinutes"
                  name="estimatedMinutes"
                  type="number"
                  min="1"
                  value={formData.estimatedMinutes}
                  onChange={handleChange}
                />
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="notes">Study notes</label>
              <textarea
                id="notes"
                name="notes"
                rows="10"
                placeholder="Write each paragraph on a new line to create clean study blocks."
                value={formData.notes}
                onChange={handleChange}
              />
            </div>

            <button className="action-btn primary full" onClick={addContent}>
              Add lesson to library
            </button>
          </div>
        </article>

        <article className="panel-card">
          <div className="panel-header">
            <div>
              <p className="eyebrow">What changed</p>
              <h4>Why richer lesson data matters now</h4>
            </div>
          </div>

          <ul className="check-list">
            <li className="done">Estimated minutes power the dashboard progress totals.</li>
            <li className="done">Playlists now show completion percentages.</li>
            <li className="done">Per-lesson personal notes stay attached to each lesson.</li>
            <li className="done">Saved lessons and completions show up across the feed.</li>
          </ul>
        </article>
      </section>
    </div>
  )
}
