import { useMemo, useState, useRef } from 'react'

const QUICK_SITES = [
  { label: 'MDN', value: 'site:developer.mozilla.org ' },
  { label: 'React Docs', value: 'site:react.dev ' },
  { label: 'Wikipedia', value: 'site:wikipedia.org ' },
  { label: 'YouTube', value: 'site:youtube.com ' },
]

function buildPrompt(question) {
  if (!question.trim()) return ''

  return `You are my study coach. Help me learn "${question}".

1. Explain it simply in under 6 bullet points.
2. Give me one practical example.
3. List common mistakes to avoid.
4. End with 3 self-test questions.`
}

export default function FocusBrowser({ currentItem }) {
  const [query, setQuery] = useState('')
  const [engine, setEngine] = useState('prompt')
  const [scratchpad, setScratchpad] = useState('')
  const [savedLinks, setSavedLinks] = useState(() => {
    const stored = localStorage.getItem('learnx-saved-links')
    return stored ? JSON.parse(stored) : []
  })
  
  // Doc Q&A State
  const fileInputRef = useRef(null)
  const [docQuery, setDocQuery] = useState('')
  const [docQaState, setDocQaState] = useState({
    uploaded: false,
    loading: false,
    answer: '',
    error: ''
  })

  const prompt = useMemo(() => buildPrompt(query), [query])

  const runSearch = (selectedEngine) => {
    if (!query.trim()) return

    const encoded = encodeURIComponent(query)
    const urls = {
      google: `https://www.google.com/search?q=${encoded}`,
      wiki: `https://en.wikipedia.org/wiki/Special:Search?search=${encoded}`,
      youtube: `https://www.youtube.com/results?search_query=${encoded}`,
    }

    window.open(urls[selectedEngine], '_blank', 'noopener,noreferrer')
  }

  const addSavedLink = () => {
    if (!query.trim()) return
    const next = [{ label: query.trim(), url: `https://www.google.com/search?q=${encodeURIComponent(query.trim())}` }, ...savedLinks].slice(0, 8)
    setSavedLinks(next)
    localStorage.setItem('learnx-saved-links', JSON.stringify(next))
  }

  const applyQuickSite = (prefix) => {
    setQuery(previous => `${prefix}${previous}`.trim())
  }

  const handleFileUpload = async (event) => {
    const file = event.target.files[0];
    if (!file) return;

    setDocQaState(prev => ({ ...prev, loading: true, error: '', answer: '' }));
    
    const formData = new FormData();
    formData.append('file', file);

    try {
      const res = await fetch('http://127.0.0.1:5000/api/documents/upload', {
        method: 'POST',
        body: formData
      });
      const data = await res.json();
      if (res.ok) {
        setDocQaState(prev => ({ ...prev, loading: false, uploaded: true }));
      } else {
        setDocQaState(prev => ({ ...prev, loading: false, error: data.error || 'Upload failed' }));
      }
    } catch (err) {
      setDocQaState(prev => ({ ...prev, loading: false, error: err.message }));
    }
  };

  const handleAskDocument = async () => {
    if (!docQuery.trim()) return;
    
    setDocQaState(prev => ({ ...prev, loading: true, error: '', answer: '' }));
    
    try {
      const res = await fetch('http://127.0.0.1:5000/api/documents/ask', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question: docQuery })
      });
      const data = await res.json();
      if (res.ok) {
        setDocQaState(prev => ({ ...prev, loading: false, answer: data.answer }));
      } else {
        setDocQaState(prev => ({ ...prev, loading: false, error: data.error || 'Failed to get answer' }));
      }
    } catch (err) {
      setDocQaState(prev => ({ ...prev, loading: false, error: err.message }));
    }
  };

  return (
    <div className="focus-browser">
      <div className="browser-header">
        <div>
          <p className="eyebrow">Research workspace</p>
          <h4>Safer study mode with prompts, search shortcuts, and scratch notes</h4>
        </div>

        <div className="mode-switch">
          <button className={engine === 'prompt' ? 'active' : ''} onClick={() => setEngine('prompt')}>
            Prompt Builder
          </button>
          <button className={engine === 'search' ? 'active' : ''} onClick={() => setEngine('search')}>
            Search Launch
          </button>
          <button className={engine === 'docqa' ? 'active' : ''} onClick={() => setEngine('docqa')}>
            Offline Doc Q&A
          </button>
          <button className={engine === 'scratchpad' ? 'active' : ''} onClick={() => setEngine('scratchpad')}>
            Scratchpad
          </button>
        </div>
      </div>

      <div className="browser-query-row">
        <input
          type="text"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder={currentItem ? `Research around "${currentItem.title}"` : 'Search a concept, API, or topic'}
        />
        <button className="action-btn primary" onClick={addSavedLink}>
          Save query
        </button>
      </div>

      <div className="quick-sites">
        {QUICK_SITES.map((site) => (
          <button key={site.label} className="pill-btn" onClick={() => applyQuickSite(site.value)}>
            {site.label}
          </button>
        ))}
      </div>

      {engine === 'prompt' && (
        <div className="browser-grid">
          <article className="panel-card">
            <div className="panel-header">
              <div>
                <p className="eyebrow">Prompt preview</p>
                <h4>Use this with any AI tool you trust</h4>
              </div>
            </div>
            <pre className="prompt-box">{prompt || 'Type a topic above to generate a study prompt.'}</pre>
          </article>

          <article className="panel-card">
            <div className="panel-header">
              <div>
                <p className="eyebrow">Lesson context</p>
                <h4>Keep your research aligned</h4>
              </div>
            </div>
            <ul className="check-list">
              <li className="done">Topic: {currentItem?.title || 'No lesson selected'}</li>
              <li className="done">Playlist: {currentItem?.playlist || 'General'}</li>
              <li className="done">Suggested angle: compare examples, edge cases, and implementation patterns.</li>
            </ul>
          </article>
        </div>
      )}

      {engine === 'search' && (
        <div className="browser-grid">
          <article className="panel-card">
            <div className="panel-header">
              <div>
                <p className="eyebrow">Launch search</p>
                <h4>Open focused research in a new tab</h4>
              </div>
            </div>
            <div className="search-launch-grid">
              <button className="action-btn primary full" onClick={() => runSearch('google')}>Open Google</button>
              <button className="action-btn secondary full" onClick={() => runSearch('wiki')}>Open Wikipedia</button>
              <button className="action-btn ghost full" onClick={() => runSearch('youtube')}>Open YouTube</button>
            </div>
          </article>

          <article className="panel-card">
            <div className="panel-header">
              <div>
                <p className="eyebrow">Saved links</p>
                <h4>Keep your recurring searches handy</h4>
              </div>
            </div>
            <div className="recent-list">
              {savedLinks.length ? savedLinks.map((link) => (
                <a key={`${link.label}-${link.url}`} className="recent-item link-item" href={link.url} target="_blank" rel="noreferrer">
                  <div>
                    <strong>{link.label}</strong>
                    <span>Open saved research query</span>
                  </div>
                  <span className="recent-tag">Search</span>
                </a>
              )) : (
                <div className="empty-inline">Save a query to build your own research shelf.</div>
              )}
            </div>
          </article>
        </div>
      )}

      {engine === 'docqa' && (
        <div className="browser-grid">
          <article className="panel-card fill">
            <div className="panel-header">
              <div>
                <p className="eyebrow">Local AI RAG</p>
                <h4>Upload a document and ask questions securely offline</h4>
              </div>
            </div>
            
            <div className="docqa-container" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {!docQaState.uploaded ? (
                <div className="upload-section" style={{ padding: '2rem', border: '2px dashed #444', borderRadius: '8px', textAlign: 'center' }}>
                  <input 
                    type="file" 
                    accept=".txt" 
                    ref={fileInputRef} 
                    style={{ display: 'none' }} 
                    onChange={handleFileUpload} 
                  />
                  <button 
                    className="action-btn primary" 
                    onClick={() => fileInputRef.current?.click()}
                    disabled={docQaState.loading}
                  >
                    {docQaState.loading ? 'Uploading & Loading Model...' : 'Upload .txt Document'}
                  </button>
                  <p style={{ marginTop: '1rem', fontSize: '0.9rem', color: '#888' }}>
                    Your document is processed 100% offline. No data leaves your machine. The first run may take a few minutes to download the AI model.
                  </p>
                  {docQaState.error && <p style={{ color: '#ff4444', marginTop: '0.5rem' }}>{docQaState.error}</p>}
                </div>
              ) : (
                <div className="chat-section" style={{ display: 'flex', flexDirection: 'column', gap: '1rem', height: '100%' }}>
                  <div className="browser-query-row">
                    <input
                      type="text"
                      value={docQuery}
                      onChange={(event) => setDocQuery(event.target.value)}
                      placeholder="Ask a question about the uploaded document..."
                      onKeyDown={(e) => e.key === 'Enter' && handleAskDocument()}
                    />
                    <button className="action-btn primary" onClick={handleAskDocument} disabled={docQaState.loading || !docQuery.trim()}>
                      {docQaState.loading ? 'Thinking...' : 'Ask AI'}
                    </button>
                  </div>
                  
                  {docQaState.error && <div style={{ color: '#ff4444', padding: '1rem', background: '#331111', borderRadius: '8px' }}>{docQaState.error}</div>}
                  
                  {docQaState.answer && (
                    <div className="prompt-box" style={{ flex: 1, whiteSpace: 'pre-wrap' }}>
                      {docQaState.answer}
                    </div>
                  )}
                </div>
              )}
            </div>
          </article>
        </div>
      )}

      {engine === 'scratchpad' && (
        <article className="panel-card fill">
          <div className="panel-header">
            <div>
              <p className="eyebrow">Scratchpad</p>
              <h4>Capture quick code thoughts while researching</h4>
            </div>
          </div>
          <textarea
            className="scratchpad-input"
            value={scratchpad}
            onChange={(event) => setScratchpad(event.target.value)}
            placeholder="Write snippets, pseudo code, or checkpoint notes here..."
          />
        </article>
      )}
    </div>
  )
}
