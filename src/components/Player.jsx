function getYoutubeId(url) {
  if (!url) return ''
  const watchMatch = url.match(/[?&]v=([^&]+)/)
  if (watchMatch) return watchMatch[1]
  const shortMatch = url.match(/youtu\.be\/([^?]+)/)
  return shortMatch ? shortMatch[1] : ''
}

export default function Player({ item }) {
  const videoId = getYoutubeId(item.url)

  if (!videoId) {
    return (
      <div className="player-fallback">
        <p>Video unavailable</p>
        <span>Add a valid YouTube watch link to load this lesson.</span>
      </div>
    )
  }

  return (
    <iframe
      src={`https://www.youtube.com/embed/${videoId}?autoplay=1&rel=0&modestbranding=1`}
      width="100%"
      height="100%"
      title={item.title || 'Video Player'}
      frameBorder="0"
      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
      allowFullScreen
      style={{ display: 'block' }}
    />
  )
}
