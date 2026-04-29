/* global chrome */

document.documentElement.setAttribute('data-learnx-extension', 'true')

console.log('LearnX Extension stamped the page at document_start.')

window.addEventListener('message', (event) => {
  if (event.source !== window) return
  if (event.data.type !== 'LEARNX_STATUS_UPDATE') return

  try {
    chrome.runtime.sendMessage({
      action: 'UPDATE_FOCUS',
      status: event.data.status,
    })
  } catch {
    console.warn('Extension disconnected (expected during reload).')
  }
})
