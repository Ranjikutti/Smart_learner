const FOCUS_API_BASE = import.meta.env.VITE_FOCUS_API_URL || 'http://127.0.0.1:5000'

async function parseJson(response) {
  if (!response.ok) {
    throw new Error(`Focus API request failed with ${response.status}`)
  }

  return response.json()
}

export async function getFocusHealth(signal) {
  const response = await fetch(`${FOCUS_API_BASE}/api/focus/health`, {
    method: 'GET',
    cache: 'no-store',
    signal,
  })

  return parseJson(response)
}

export async function resetFocusSession(signal) {
  const response = await fetch(`${FOCUS_API_BASE}/api/focus/reset`, {
    method: 'POST',
    cache: 'no-store',
    signal,
  })

  return parseJson(response)
}

export async function analyzeFocusFrame(frameBlob, signal) {
  const formData = new FormData()
  formData.append('frame', frameBlob, 'frame.jpg')

  const response = await fetch(`${FOCUS_API_BASE}/api/focus/analyze`, {
    method: 'POST',
    body: formData,
    cache: 'no-store',
    signal,
  })

  return parseJson(response)
}
