"use client"
import { imageUrl } from "@/lib/api"

const GRADE_CLASS: Record<string, string> = {
  "A+": "grade-ap", A: "grade-a", B: "grade-b", C: "grade-c", D: "grade-d"
}

function ScoreBar({ value, max = 10, color = "#e8ff47" }: { value: number; max?: number; color?: string }) {
  const pct = Math.round((value / max) * 100)
  return (
    <div className="w-full h-1.5 bg-carbon-700 rounded-full overflow-hidden">
      <div
        className="h-full rounded-full transition-all duration-700"
        style={{ width: `${pct}%`, background: color }}
      />
    </div>
  )
}

export default function ResultCard({ result }: { result: any }) {
  if (!result) return null

  return (
    <div className="mt-8 animate-fade-up">
      <h2 className="font-display text-xl font-600 mb-4 text-white">Analysis Result</h2>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

        {/* Image Preview */}
        <div className="rounded-2xl overflow-hidden bg-carbon-800 border border-carbon-700">
          {result.image_url ? (
            <img
              src={imageUrl(result.image_url)}
              alt={result.filename}
              className="w-full h-64 object-cover"
            />
          ) : (
            <div className="w-full h-64 flex items-center justify-center text-carbon-600 font-mono text-sm">
              No preview available
            </div>
          )}
          <div className="p-4 flex items-center justify-between">
            <span className="text-carbon-500 text-sm font-mono truncate">{result.filename}</span>
            <span className={`px-3 py-1 rounded-lg text-sm font-display font-700 ${GRADE_CLASS[result.listing_grade] || "grade-b"}`}>
              {result.listing_grade}
            </span>
          </div>
        </div>

        {/* Analysis Details */}
        <div className="space-y-4">

          {/* Quality Score */}
          <div className="p-4 bg-carbon-900 rounded-xl border border-carbon-700">
            <div className="flex items-center justify-between mb-3">
              <span className="text-carbon-400 text-sm font-mono">Quality Score</span>
              <span className="font-display text-3xl font-700 text-accent">{result.quality_score}<span className="text-base text-carbon-500">/10</span></span>
            </div>
            <ScoreBar value={result.quality_score} />
          </div>

          {/* Room & Style */}
          <div className="grid grid-cols-2 gap-3">
            <div className="p-4 bg-carbon-900 rounded-xl border border-carbon-700">
              <p className="text-carbon-500 text-xs font-mono mb-1">Room Type</p>
              <p className="font-display font-600 capitalize text-white">{result.room_type}</p>
              <p className="text-carbon-600 text-xs mt-1">{Math.round(result.room_confidence * 100)}% confident</p>
            </div>
            <div className="p-4 bg-carbon-900 rounded-xl border border-carbon-700">
              <p className="text-carbon-500 text-xs font-mono mb-1">Design Style</p>
              <p className="font-display font-600 capitalize text-white text-sm">{result.design_style}</p>
              <p className="text-carbon-600 text-xs mt-1">{Math.round(result.style_confidence * 100)}% confident</p>
            </div>
          </div>

          {/* Condition & Lighting */}
          <div className="grid grid-cols-2 gap-3">
            <div className="p-4 bg-carbon-900 rounded-xl border border-carbon-700">
              <p className="text-carbon-500 text-xs font-mono mb-1">Condition</p>
              <p className="text-sm font-600 text-white capitalize">{result.condition}</p>
            </div>
            <div className="p-4 bg-carbon-900 rounded-xl border border-carbon-700">
              <p className="text-carbon-500 text-xs font-mono mb-1">Lighting</p>
              <p className="text-sm font-600 text-white capitalize">{result.lighting}</p>
            </div>
          </div>

          {/* Top Rooms & Styles */}
          <div className="p-4 bg-carbon-900 rounded-xl border border-carbon-700">
            <p className="text-carbon-500 text-xs font-mono mb-3">Top Room Predictions</p>
            <div className="space-y-2">
              {result.top_rooms?.map((r: any, i: number) => (
                <div key={i} className="flex items-center gap-3">
                  <span className="text-xs text-carbon-500 w-28 capitalize truncate">{r.label}</span>
                  <div className="flex-1 h-1 bg-carbon-700 rounded-full overflow-hidden">
                    <div className="h-full bg-accent/60 rounded-full" style={{ width: `${Math.round(r.score * 100)}%` }} />
                  </div>
                  <span className="text-xs text-carbon-500 font-mono w-10 text-right">{Math.round(r.score * 100)}%</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
