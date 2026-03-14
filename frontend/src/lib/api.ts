const BASE = process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:8000"

export async function analyzeImage(file: File) {
  const form = new FormData()
  form.append("file", file)
  const res = await fetch(`${BASE}/api/images/analyze`, { method: "POST", body: form })
  if (!res.ok) throw new Error(await res.text())
  return res.json()
}

export async function batchAnalyze(files: File[]) {
  const form = new FormData()
  files.forEach(f => form.append("files", f))
  const res = await fetch(`${BASE}/api/images/batch`, { method: "POST", body: form })
  if (!res.ok) throw new Error(await res.text())
  return res.json()
}

export async function semanticSearch(query: string, filters: {
  top_k?: number
  min_quality?: number
  room_type?: string
  min_grade?: string
} = {}) {
  const res = await fetch(`${BASE}/api/search/`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ query, top_k: 12, ...filters })
  })
  if (!res.ok) throw new Error(await res.text())
  return res.json()
}

export async function getAllImages() {
  const res = await fetch(`${BASE}/api/search/all`)
  if (!res.ok) throw new Error(await res.text())
  return res.json()
}

export async function clearIndex() {
  const res = await fetch(`${BASE}/api/search/clear`, { method: "DELETE" })
  return res.json()
}

export function imageUrl(path: string) {
  if (!path) return ""
  if (path.startsWith("http")) return path
  return `${BASE}${path}`
}
