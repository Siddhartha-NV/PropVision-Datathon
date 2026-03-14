"use client"
import { useState } from "react"
import { semanticSearch } from "@/lib/api"
import SearchResults from "./SearchResults"

const EXAMPLE_QUERIES = [
  "bright Scandinavian kitchen with natural light",
  "spacious modern living room",
  "cozy bohemian bedroom",
  "pristine luxury bathroom",
  "industrial home office",
]

const ROOM_TYPES = ["", "bedroom", "living room", "kitchen", "bathroom", "home office", "dining room"]
const GRADES = ["", "A+", "A", "B"]

export default function SearchBar() {
  const [query, setQuery] = useState("")
  const [results, setResults] = useState<any>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [roomFilter, setRoomFilter] = useState("")
  const [gradeFilter, setGradeFilter] = useState("")
  const [qualityFilter, setQualityFilter] = useState(0)

  const doSearch = async (q?: string) => {
    const searchQuery = q || query
    if (!searchQuery.trim()) return
    setLoading(true); setError(null)
    try {
      const data = await semanticSearch(searchQuery, {
        room_type: roomFilter || undefined,
        min_grade: gradeFilter || undefined,
        min_quality: qualityFilter > 0 ? qualityFilter : undefined,
      })
      setResults(data)
    } catch (e: any) {
      setError(e.message)
    } finally { setLoading(false) }
  }

  return (
    <div>
      {/* Search Input */}
      <div className="relative mt-2">
        <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="text-carbon-500">
            <circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/>
          </svg>
        </div>
        <input
          type="text"
          value={query}
          onChange={e => setQuery(e.target.value)}
          onKeyDown={e => e.key === "Enter" && doSearch()}
          placeholder="Try: bright Scandinavian kitchen with natural light..."
          className="w-full bg-carbon-900 border border-carbon-700 rounded-2xl pl-12 pr-32 py-5 text-white placeholder-carbon-600 font-body text-base focus:outline-none focus:border-accent transition-colors"
        />
        <button
          onClick={() => doSearch()}
          disabled={loading || !query.trim()}
          className="absolute right-3 top-1/2 -translate-y-1/2 px-5 py-2.5 bg-accent text-carbon-950 rounded-xl font-display font-600 text-sm disabled:opacity-40 disabled:cursor-not-allowed hover:bg-accent-dim transition-colors"
        >
          {loading ? "Searching..." : "Search"}
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3 mt-4">
        <select
          value={roomFilter}
          onChange={e => setRoomFilter(e.target.value)}
          className="bg-carbon-800 border border-carbon-700 rounded-lg px-3 py-2 text-sm text-carbon-300 focus:outline-none focus:border-accent"
        >
          {ROOM_TYPES.map(r => <option key={r} value={r}>{r || "All room types"}</option>)}
        </select>
        <select
          value={gradeFilter}
          onChange={e => setGradeFilter(e.target.value)}
          className="bg-carbon-800 border border-carbon-700 rounded-lg px-3 py-2 text-sm text-carbon-300 focus:outline-none focus:border-accent"
        >
          {GRADES.map(g => <option key={g} value={g}>{g ? `Min grade: ${g}` : "Any grade"}</option>)}
        </select>
        <div className="flex items-center gap-2">
          <span className="text-xs text-carbon-500 font-mono">Min quality:</span>
          <input
            type="range" min={0} max={9} step={1} value={qualityFilter}
            onChange={e => setQualityFilter(Number(e.target.value))}
            className="w-24 accent-accent"
          />
          <span className="text-xs font-mono text-accent w-4">{qualityFilter > 0 ? qualityFilter : "–"}</span>
        </div>
      </div>

      {/* Example Queries */}
      <div className="flex flex-wrap gap-2 mt-4">
        <span className="text-xs text-carbon-600 font-mono pt-1">Try:</span>
        {EXAMPLE_QUERIES.map(q => (
          <button
            key={q}
            onClick={() => { setQuery(q); doSearch(q) }}
            className="px-3 py-1.5 bg-carbon-800 hover:bg-carbon-700 border border-carbon-700 rounded-full text-xs text-carbon-400 hover:text-white transition-all"
          >
            {q}
          </button>
        ))}
      </div>

      {error && (
        <div className="mt-4 p-3 bg-coral/10 border border-coral/30 rounded-xl text-coral text-sm">
          {error}
        </div>
      )}

      {results && <SearchResults data={results} />}
    </div>
  )
}
