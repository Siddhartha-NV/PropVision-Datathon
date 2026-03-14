"use client"
import { imageUrl } from "@/lib/api"

const GRADE_CLASS: Record<string, string> = {
  "A+": "grade-ap", A: "grade-a", B: "grade-b", C: "grade-c", D: "grade-d"
}

export default function BatchResults({ data }: { data: any }) {
  if (!data?.results?.length) return null

  return (
    <div className="mt-8 animate-fade-up">
      <div className="flex items-center justify-between mb-5">
        <h2 className="font-display text-xl font-600">
          Batch Results <span className="text-carbon-500 font-400">— {data.total} images ranked</span>
        </h2>
        <div className="flex items-center gap-4">
          <div className="text-sm">
            <span className="text-carbon-500">Avg quality </span>
            <span className="font-mono text-accent font-600">{data.average_quality}/10</span>
          </div>
          {data.best_image && (
            <div className="px-3 py-1.5 bg-accent/10 border border-accent/20 rounded-lg text-xs text-accent font-mono">
              Best: {data.best_image.filename?.split(".")[0]?.slice(-12)}
            </div>
          )}
        </div>
      </div>

      {/* Best image highlight */}
      {data.best_image && (
        <div className="mb-6 p-4 bg-accent/5 border border-accent/20 rounded-2xl flex items-center gap-4">
          <div className="w-2 h-2 rounded-full bg-accent animate-pulse-slow" />
          <div>
            <p className="text-xs text-accent font-mono mb-0.5">RECOMMENDED HERO IMAGE</p>
            <p className="font-display font-600">{data.best_image.filename} — {data.best_image.room_type}, {data.best_image.design_style}</p>
          </div>
          <span className={`ml-auto px-3 py-1 rounded-lg font-display font-700 text-sm ${GRADE_CLASS[data.best_image.listing_grade] || "grade-b"}`}>
            {data.best_image.listing_grade}
          </span>
        </div>
      )}

      {/* Grid of all results */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {data.results.map((r: any, i: number) => (
          <div key={r.image_id || i} className="bg-carbon-900 rounded-xl border border-carbon-700 overflow-hidden group hover:border-carbon-600 transition-all">
            <div className="relative">
              {r.image_url ? (
                <img
                  src={imageUrl(r.image_url)}
                  alt={r.filename}
                  className="w-full h-36 object-cover group-hover:scale-105 transition-transform duration-300"
                />
              ) : (
                <div className="w-full h-36 bg-carbon-800 flex items-center justify-center text-carbon-600 text-xs font-mono">
                  {r.filename}
                </div>
              )}
              <div className="absolute top-2 right-2">
                <span className={`px-2 py-0.5 rounded text-xs font-display font-700 ${GRADE_CLASS[r.listing_grade] || "grade-b"}`}>
                  {r.listing_grade}
                </span>
              </div>
              {i === 0 && (
                <div className="absolute top-2 left-2">
                  <span className="px-2 py-0.5 rounded bg-accent text-carbon-950 text-xs font-mono font-600">
                    #1 Best
                  </span>
                </div>
              )}
            </div>
            <div className="p-3">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs text-carbon-500 capitalize">{r.room_type}</span>
                <span className="text-xs font-mono text-accent font-600">{r.quality_score}/10</span>
              </div>
              <p className="text-xs text-carbon-600 capitalize truncate">{r.design_style}</p>
              <div className="mt-2 h-1 bg-carbon-700 rounded-full overflow-hidden">
                <div className="h-full bg-accent/60 rounded-full" style={{ width: `${Math.round(r.quality_score * 10)}%` }} />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
