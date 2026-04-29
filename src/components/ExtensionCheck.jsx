import { useEffect, useState } from 'react'

const DEMO_MODE_KEY = 'learnx-demo-mode'

export default function ExtensionCheck({ children }) {
  const [isInstalled, setIsInstalled] = useState(false)
  const [allowDemoMode, setAllowDemoMode] = useState(() => localStorage.getItem(DEMO_MODE_KEY) === 'true')
  const [showSetup, setShowSetup] = useState(false)

  useEffect(() => {
    const checkExtension = () => {
      const hasExtension = document.documentElement.getAttribute('data-learnx-extension')
      if (hasExtension) {
        setIsInstalled(true)
      }
    }

    checkExtension()
    const observer = new MutationObserver(checkExtension)
    observer.observe(document.documentElement, { attributes: true })
    return () => observer.disconnect()
  }, [])

  if (isInstalled || allowDemoMode) {
    return children
  }

  return (
    <div className="extension-gate">
      <div className="extension-card">
        <p className="eyebrow">Focus protection</p>
        <h1>Install the helper or continue in demo mode</h1>
        <p>
          The browser helper lets LearnX enforce distraction blocking. If you only want to explore
          the UI and study flow right now, demo mode will unlock the app without extension features.
        </p>

        <div className="extension-actions">
          <button
            className="action-btn primary"
            onClick={() => setShowSetup(previous => !previous)}
          >
            {showSetup ? 'Hide setup steps' : 'Load local extension'}
          </button>
          <button
            className="action-btn secondary"
            onClick={() => {
              localStorage.setItem(DEMO_MODE_KEY, 'true')
              setAllowDemoMode(true)
            }}
          >
            Continue in demo mode
          </button>
        </div>

        {showSetup && (
          <div className="extension-steps">
            <strong>How to enable it in Chrome</strong>
            <ol>
              <li>Open `chrome://extensions` in Chrome.</li>
              <li>Turn on Developer mode.</li>
              <li>Click Load unpacked.</li>
              <li>Select the `learnx-extension` folder from this project.</li>
              <li>Refresh LearnX after the extension is enabled.</li>
            </ol>
          </div>
        )}

        <p className="extension-footnote">
          The extension asks for tab and page access because it needs to detect distracting sites and block them when focus drops.
        </p>
      </div>
    </div>
  )
}
