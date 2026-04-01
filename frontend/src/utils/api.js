/**
 * Backend API client — wraps all endpoints with error handling.
 * Vite proxy routes /upload, /ask, /session → http://localhost:8000
 */

/** Upload a PDF with XHR so we get upload progress events. */
export function uploadPDF(file, onProgress) {
  return new Promise((resolve, reject) => {
    const fd = new FormData()
    fd.append('file', file)

    const xhr = new XMLHttpRequest()

    xhr.upload.addEventListener('progress', (e) => {
      if (e.lengthComputable && onProgress) {
        onProgress(Math.round((e.loaded / e.total) * 100))
      }
    })

    xhr.addEventListener('load', () => {
      try {
        const data = JSON.parse(xhr.responseText)
        if (xhr.status >= 200 && xhr.status < 300) resolve(data)
        else reject(new Error(data.detail || `Upload failed (${xhr.status})`))
      } catch {
        reject(new Error('Invalid server response — is the backend running?'))
      }
    })

    xhr.addEventListener('error',  () => reject(new Error('Network error — backend unreachable.')))
    xhr.addEventListener('abort',  () => reject(new Error('Upload cancelled.')))

    xhr.open('POST', '/upload')
    xhr.send(fd)
  })
}

/** Ask a question about the uploaded PDF. */
export async function askQuestion(sessionId, question) {
  const res = await fetch('/ask', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ session_id: sessionId, question }),
  })
  const data = await res.json()
  if (!res.ok) throw new Error(data.detail || `Request failed (${res.status})`)
  return data  // { answer }
}

/** Fire-and-forget session cleanup. */
export async function deleteSession(sessionId) {
  try {
    await fetch(`/session/${sessionId}`, { method: 'DELETE' })
  } catch { /* non-critical */ }
}
