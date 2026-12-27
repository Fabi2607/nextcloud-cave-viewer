// The viewer in a layer over Files. It runs in a frame of its own and gets the file by message (cave-viewer, "Host API").

const el = (tag, style, props = {}) => { const e = Object.assign(document.createElement(tag), props); e.style.cssText = style; return e }
const megabytes = (n) => (n / 1e6).toFixed(1)

const REASONS = {
  401: 'Nextcloud no longer knows you. Reload the page and sign in again.',
  403: 'You may not download this file.',
  404: 'The file is no longer there. It may have been moved or deleted.',
}

/** Fetches a file, telling how much has arrived: surveys with terrain can be over 100 MB. */
async function download(url, signal, tell) {
  let r
  try { r = await fetch(url, { signal, headers: { 'X-Requested-With': 'XMLHttpRequest' } }) } catch (e) { if (signal.aborted) throw e; throw new Error('Nextcloud cannot be reached.') }
  if (!r.ok) throw new Error(REASONS[r.status] ?? `Nextcloud answered with error ${r.status}.`)
  // Of a compressed answer only the compressed size is known.
  const size = r.headers.get('content-encoding') ? 0 : Number(r.headers.get('content-length')), parts = []
  let got = 0
  try {
    for (const reader = r.body.getReader(); ;) {
      const { done, value } = await reader.read()
      if (done) break
      parts.push(value)
      got += value.length
      tell(size ? `Loading… ${megabytes(got)} of ${megabytes(size)} MB` : `Loading… ${megabytes(got)} MB`)
    }
  } catch (e) { if (signal.aborted) throw e; throw new Error('The connection was lost while the file was loading.') }
  return new Blob(parts).arrayBuffer()
}

export function openSurvey({ name, url }) {
  const dialog = el('dialog', 'position:fixed;inset:0;width:100vw;height:100dvh;max-width:none;max-height:none;margin:0;padding:0;border:0;background:#000;color:#d6d9de;overflow:hidden')
  dialog.setAttribute('aria-label', `Cave Viewer: ${name}`)
  const page = el('div', 'display:flex;flex-direction:column;width:100%;height:100%')
  const bar = el('div', 'flex:none;display:flex;align-items:center;gap:12px;height:44px;padding:0 6px 0 16px;background:#16181c')
  const title = el('span', 'flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-weight:600', { textContent: name })
  const close = el('button', 'width:36px;height:36px;min-height:0;margin:0;padding:0;border:0;border-radius:8px;background:transparent;color:inherit;font-size:18px;cursor:pointer', { type: 'button', textContent: '✕', title: 'Close' })
  close.setAttribute('aria-label', 'Close')
  const place = el('div', 'flex:1;min-height:0;position:relative')
  const frame = el('iframe', 'position:absolute;inset:0;width:100%;height:100%;border:0;background:#000', { title: 'Cave Viewer', src: OC.generateUrl('/apps/caveviewer/viewer') })
  const note = el('p', 'position:absolute;inset:0;margin:0;padding:24px;display:flex;align-items:center;justify-content:center;text-align:center;background:#000', { textContent: 'Loading…' })
  note.setAttribute('role', 'status')
  bar.append(title, close); place.append(frame, note); page.append(bar, place); dialog.append(page)

  const stop = new AbortController()
  // The browser's Back closes the viewer, as people expect on a phone, and leaves them in the same folder.
  const mark = `caveviewer-${Date.now()}`
  history.pushState({ ...history.state, caveviewer: mark }, '')
  const end = () => { if (stop.signal.aborted) return; stop.abort(); dialog.remove() }
  addEventListener('popstate', (e) => { e.stopImmediatePropagation(); end() }, { signal: stop.signal, capture: true })
  close.onclick = () => history.back()
  dialog.addEventListener('cancel', (e) => { e.preventDefault(); history.back() })
  // Files listens to keys on the page: what is pressed here is not meant for it.
  dialog.addEventListener('keydown', (e) => e.stopPropagation())

  const ready = new Promise((resolve) => {
    addEventListener('message', (e) => {
      if (e.source !== frame.contentWindow || e.origin !== location.origin) return
      if (e.data?.type === 'webview-ready') resolve()
      // The viewer says itself what is wrong with a file.
      if (e.data?.type === 'ready' || e.data?.type === 'load-error') { note.remove(); frame.focus() }
    }, { signal: stop.signal })
  })
  document.body.append(dialog)
  dialog.showModal()

  const load = async () => {
    try {
      const [data] = await Promise.all([download(url, stop.signal, (t) => { note.textContent = t }), ready])
      note.textContent = 'Opening…'
      // A frame for the words to show, as opening a large survey keeps the page busy.
      setTimeout(() => { if (!stop.signal.aborted) frame.contentWindow.postMessage({ type: 'load-file', name, data }, location.origin, [data]) }, 30)
    } catch (e) { if (!stop.signal.aborted) { note.setAttribute('role', 'alert'); note.textContent = e.message } }
  }
  void load()
}
