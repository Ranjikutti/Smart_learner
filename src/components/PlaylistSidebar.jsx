import { useMemo, useState } from 'react'

function getVideoId(url) {
  if (!url) return ''
  const watchMatch = url.match(/[?&]v=([^&]+)/)
  if (watchMatch) return watchMatch[1]
  const shortMatch = url.match(/youtu\.be\/([^?]+)/)
  return shortMatch ? shortMatch[1] : ''
}

function getThumb(url) {
  const videoId = getVideoId(url)
  return videoId ? `https://img.youtube.com/vi/${videoId}/mqdefault.jpg` : ''
}

export default function PlaylistSidebar({ content, currentItem, onSelect, favorites, completed }) {
  const [searchTerm, setSearchTerm] = useState('')
  const [expandedPlaylist, setExpandedPlaylist] = useState('All Lessons')

  const grouped = useMemo(() => {
    const filtered = content.filter(item => (
      item.title.toLowerCase().includes(searchTerm.toLowerCase())
      || (item.playlist || '').toLowerCase().includes(searchTerm.toLowerCase())
      || (item.type || '').toLowerCase().includes(searchTerm.toLowerCase())
    ))

    const baseGroups = filtered.reduce((acc, item) => {
      const key = item.playlist || 'General'
      if (!acc[key]) acc[key] = []
      acc[key].push(item)
      return acc
    }, {})

    return {
      'All Lessons': filtered,
      Favorites: filtered.filter(item => favorites.includes(item.id)),
      Completed: filtered.filter(item => completed.includes(item.id)),
      ...baseGroups,
    }
  }, [completed, content, favorites, searchTerm])

  const groupNames = Object.keys(grouped).filter(name => grouped[name].length > 0)

  return (
    <div className="sidebar-container">
      <div className="sidebar-header">
        <p className="eyebrow">Library</p>
        <h4>Find your next lesson</h4>
        <input
          type="text"
          placeholder="Search lessons, playlists, topics..."
          className="search-input"
          value={searchTerm}
          onChange={(event) => setSearchTerm(event.target.value)}
        />
      </div>

      <div className="playlist-scroll">
        {groupNames.map((playlist) => {
          const items = grouped[playlist]
          const isOpen = expandedPlaylist === playlist

          return (
            <div key={playlist} className="playlist-group">
              <button
                className={isOpen ? 'playlist-folder active' : 'playlist-folder'}
                onClick={() => setExpandedPlaylist(isOpen ? null : playlist)}
              >
                <span>{playlist}</span>
                <strong>{items.length}</strong>
              </button>

              {isOpen && (
                <div className="folder-content">
                  {items.map((item) => {
                    const active = currentItem?.id === item.id
                    const saved = favorites.includes(item.id)
                    const done = completed.includes(item.id)

                    return (
                      <button
                        key={item.id}
                        className={active ? 'post-card active' : 'post-card'}
                        onClick={() => onSelect(item)}
                      >
                        <div className="thumbnail-wrapper">
                          <img
                            src={getThumb(item.url)}
                            alt={item.title}
                            onError={(event) => {
                              event.currentTarget.style.display = 'none'
                            }}
                          />
                        </div>

                        <div className="post-info">
                          <h5 className="post-title">{item.title}</h5>
                          <p>{item.type || 'General'} • {item.estimatedMinutes || 18} min</p>
                          <div className="item-meta-row">
                            {saved && <span className="tiny-tag">Saved</span>}
                            {done && <span className="tiny-tag success">Done</span>}
                          </div>
                        </div>
                      </button>
                    )
                  })}
                </div>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}
