/* global chrome */

console.log('LearnX Background Service Worker is alive.')

let focusStatus = 'FOCUSED'

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  console.log('Background received:', message, sender)

  if (message.action === 'UPDATE_FOCUS') {
    focusStatus = message.status
    console.log('Focus status updated to:', focusStatus)

    if (['DISTRACTED', 'SLEEP', 'WARNING', 'FATIGUE'].includes(focusStatus)) {
      checkActiveTab()
    }
  }

  sendResponse({ received: true })
  return true
})

chrome.tabs.onActivated.addListener(() => {
  checkActiveTab()
})

chrome.tabs.onUpdated.addListener((tabId, changeInfo) => {
  if (changeInfo.status === 'complete') {
    console.log('Tab updated:', tabId)
    checkActiveTab()
  }
})

async function checkActiveTab() {
  const shouldEnforce = ['DISTRACTED', 'SLEEP', 'WARNING', 'FATIGUE'].includes(focusStatus)
  if (!shouldEnforce) return

  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true })
    if (!tab?.id || !tab.url) return

    const distractedSites = [
      'youtube.com',
      'facebook.com',
      'twitter.com',
      'instagram.com',
      'netflix.com',
      'reddit.com',
      'tiktok.com',
    ]

    if (!distractedSites.some(site => tab.url.includes(site))) return

    console.log('Blocking tab:', tab.url)

    chrome.scripting.executeScript({
      target: { tabId: tab.id },
      func: () => {
        document.body.innerHTML = `
          <div style="
            height: 100vh;
            background: #000;
            color: #ff4444;
            display: flex;
            flex-direction: column;
            justify-content: center;
            align-items: center;
            font-family: sans-serif;
            text-align: center;
            z-index: 999999;
          ">
            <h1 style="font-size: 5rem; margin: 0;">Blocked</h1>
            <h1 style="font-size: 4rem;">FOCUS LOCK</h1>
            <h2 style="color: white; margin-top: 20px;">LearnX detected distraction.</h2>
            <p style="color: #888; margin-top: 20px; font-size: 1.2rem;">Get back to your study session to unlock this browser.</p>
          </div>
        `
      },
    })
  } catch (err) {
    console.error('Blocking failed (tab might be restricted):', err)
  }
}
