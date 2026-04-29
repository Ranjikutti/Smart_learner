import { useState } from 'react'

export default function PinModal({ onClose, onUnlock }) {
  const [pin, setPin] = useState('')
  const [error, setError] = useState(false)

  const handleSubmit = (event) => {
    event.preventDefault()
    if (pin === '2025') {
      onUnlock()
      return
    }

    setError(true)
    setPin('')
  }

  return (
    <div className="modal-backdrop">
      <div className="modal-card">
        <p className="eyebrow">Protected setting</p>
        <h3>Focus Mode is locked</h3>
        <p>Enter the admin PIN to turn tracking off for this session.</p>

        <form onSubmit={handleSubmit} className="pin-form">
          <input
            type="password"
            value={pin}
            onChange={(event) => {
              setPin(event.target.value)
              setError(false)
            }}
            placeholder="Enter PIN"
            autoFocus
          />

          {error && <span className="error-text">Incorrect PIN. Try again.</span>}

          <div className="modal-actions">
            <button type="button" className="action-btn ghost full" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="action-btn primary full">
              Unlock
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
