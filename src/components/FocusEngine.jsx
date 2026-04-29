import { useCallback, useEffect, useRef, useState } from 'react'
import { analyzeFocusFrame, getFocusHealth, resetFocusSession } from '../lib/focusApi'

const VOICE = {
  SLEEP: ['Wake up. Stay focused.', 'You are drifting off.', 'Eyes open. Lesson active.'],
  WARNING: ['Stay sharp. Your attention is dropping.', 'You are starting to drift.'],
  DISTRACTED: ['Eyes back on the lesson.', 'Come back to LearnX.', 'Session still running.'],
}

const CAPTURE_WIDTH = 320
const CAPTURE_HEIGHT = 240
const CAPTURE_INTERVAL = 700

function canvasToBlob(canvas) {
  return new Promise((resolve) => {
    canvas.toBlob(resolve, 'image/jpeg', 0.62)
  })
}

export default function FocusEngine({ onStatusChange, onScoreChange, isTracking }) {
  const videoRef = useRef(null)
  const streamRef = useRef(null)
  const loopRef = useRef(null)
  const requestRef = useRef(null)
  const lastSpeak = useRef(0)
  const lastStatus = useRef('PAUSED')
  const currentScore = useRef(100)
  const canvasRef = useRef(null)

  const [showCamera, setShowCamera] = useState(false)
  const [backendState, setBackendState] = useState('checking')
  const [backendMessage, setBackendMessage] = useState('Checking Flask focus engine...')

  const speak = useCallback((type) => {
    if (!VOICE[type]) return

    const now = Date.now()
    if (now - lastSpeak.current < 10000) return

    const message = VOICE[type][Math.floor(Math.random() * VOICE[type].length)]
    window.speechSynthesis.cancel()
    const utterance = new SpeechSynthesisUtterance(message)
    utterance.rate = 0.93
    utterance.pitch = 0.9
    window.speechSynthesis.speak(utterance)
    lastSpeak.current = now
  }, [])

  const stop = useCallback(() => {
    if (loopRef.current) {
      window.clearInterval(loopRef.current)
      loopRef.current = null
    }

    if (requestRef.current) {
      requestRef.current.abort()
      requestRef.current = null
    }

    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop())
      streamRef.current = null
    }

    onStatusChange('PAUSED')
  }, [onStatusChange])

  const captureAndAnalyze = useCallback(async () => {
    if (!videoRef.current || !streamRef.current || requestRef.current) return
    if (videoRef.current.readyState < 2) return

    const canvas = canvasRef.current || document.createElement('canvas')
    canvas.width = CAPTURE_WIDTH
    canvas.height = CAPTURE_HEIGHT
    canvasRef.current = canvas

    const context = canvas.getContext('2d', { willReadFrequently: true })
    if (!context) return

    context.drawImage(videoRef.current, 0, 0, CAPTURE_WIDTH, CAPTURE_HEIGHT)
    const frameBlob = await canvasToBlob(canvas)
    if (!frameBlob) return

    const controller = new AbortController()
    requestRef.current = controller

    try {
      const payload = await analyzeFocusFrame(frameBlob, controller.signal)
      currentScore.current = payload.focus_score
      onScoreChange(payload.focus_score)
      onStatusChange(payload.status)

      if (lastStatus.current !== payload.status) {
        if (payload.status !== 'FOCUSED') {
          speak(payload.status)
        }
        lastStatus.current = payload.status
      }
    } catch {
      setBackendState('offline')
      setBackendMessage('Backend disconnected. Restart python backend/app.py')
      onStatusChange('PAUSED')
    } finally {
      requestRef.current = null
    }
  }, [onScoreChange, onStatusChange, speak])

  useEffect(() => {
    let ignore = false

    const check = async () => {
      try {
        const payload = await getFocusHealth()
        if (ignore) return
        setBackendState('ready')
        setBackendMessage(`Flask focus engine ready (${payload.mode})`)
      } catch {
        if (ignore) return
        setBackendState('offline')
        setBackendMessage('Backend offline. Run python backend/app.py')
      }
    }

    check()
    const interval = window.setInterval(check, 15000)

    return () => {
      ignore = true
      window.clearInterval(interval)
      stop()
    }
  }, [stop])

  useEffect(() => {
    if (!isTracking || backendState !== 'ready') {
      stop()
      return undefined
    }

    const start = async () => {
      try {
        await resetFocusSession()
        const stream = await navigator.mediaDevices.getUserMedia({
          video: {
            width: { ideal: 640 },
            height: { ideal: 480 },
            facingMode: 'user',
          },
          audio: false,
        })

        streamRef.current = stream
        if (videoRef.current) {
          videoRef.current.srcObject = stream
        }

        loopRef.current = window.setInterval(captureAndAnalyze, CAPTURE_INTERVAL)
      } catch {
        setBackendMessage('Camera permission is required for focus tracking.')
        onStatusChange('PAUSED')
      }
    }

    start()
    return stop
  }, [backendState, captureAndAnalyze, isTracking, onStatusChange, stop])

  useEffect(() => {
    if (!isTracking) return undefined

    const handleVisibility = () => {
      if (document.hidden) {
        currentScore.current = Math.max(0, currentScore.current - 4)
        onScoreChange(currentScore.current)
        onStatusChange('DISTRACTED')
        speak('DISTRACTED')
      }
    }

    const handleBlur = () => {
      currentScore.current = Math.max(0, currentScore.current - 2)
      onScoreChange(currentScore.current)
      onStatusChange('DISTRACTED')
    }

    document.addEventListener('visibilitychange', handleVisibility)
    window.addEventListener('blur', handleBlur)

    return () => {
      document.removeEventListener('visibilitychange', handleVisibility)
      window.removeEventListener('blur', handleBlur)
    }
  }, [isTracking, onScoreChange, onStatusChange, speak])

  return (
    <div className="camera-dock">
      <div className={`engine-chip ${backendState}`}>
        <strong>{backendState === 'ready' ? 'Focus backend ready' : backendState === 'checking' ? 'Checking backend' : 'Backend offline'}</strong>
        <span>{backendMessage}</span>
      </div>

      {isTracking && backendState === 'ready' && (
        <button className="pill-btn" onClick={() => setShowCamera(previous => !previous)}>
          {showCamera ? 'Hide camera preview' : 'Show camera preview'}
        </button>
      )}

      <video
        ref={videoRef}
        autoPlay
        muted
        playsInline
        className={showCamera ? 'camera-preview visible' : 'camera-preview'}
      />
    </div>
  )
}
