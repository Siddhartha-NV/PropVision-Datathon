"use client"
import { imageUrl } from "@/lib/api"

const GRADE_CLASS: Record<string, string> = {
  "A+": "grade-ap", A: "grade-a", B: "grade-b", C: "grade-c", D: "grade-d"
}

export default function SearchResults({ data }: { data: any }) {
  if (!data) return null

  if (data.total === 0) {
    return (
      <div className="mt-8 text-center py-12">
        <p className="text-carbon-500 font-mono text-sm">No images indexed yet.</p>
        <p className="text-carbon-600 text-xs mt-2">Upload some images in Analyze mode first, then search.</p>
      </div>
    )
  }

  return (
    <div className="mt-8 animate-fade-up">
      <div className="flex items-center justify-between mb-5">
        <h2 className="font-display text-xl font-600">
          Search Results
        </h2>
        <span className="text-sm text-carbon-500 font-mono">{data.total} matches · "{data.query}"</span>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {data.results.map((r: any, i: number) => (
          <div key={r.id || i} className="group bg-carbon-900 rounded-xl border border-carbon-700 overflow-hidden hover:border-accent/40 transition-all duration-200">
            <div className="relative overflow-hidden">
              {r.image_url || r.filename ? (
                <img
                  src={imageUrl(r.image_url || `/uploads/${r.filename}`)}
                  alt={r.filename}
                  className="w-full h-40 object-cover group-hover:scale-105 transition-transform duration-300"
                  onError={e => { (e.target as HTMLImageElement).style.display = "none" }}
                />
              ) : (
                <div className="w-full h-40 bg-carbon-800 flex items-center justify-center text-carbon-600 text-xs font-mono p-3 text-center">
                  {r.filename || "Image"}
                </div>
              )}
              {/* Similarity badge */}
              <div className="absolute top-2 left-2 px-2 py-0.5 bg-carbon-950/80 backdrop-blur rounded text-xs font-mono text-accent">
                {Math.round((r.similarity_score || 0) * 100)}% match
              </div>
              <div className="absolute top-2 right-2">
                <span className={`px-2 py-0.5 rounded text-xs font-display font-700 ${GRADE_CLASS[r.listing_grade] || "grade-b"}`}>
                  {r.listing_grade}
                </span>
              </div>
            </div>
            <div className="p-3">
              <p className="text-sm font-600 text-white capitalize mb-1">{r.room_type}</p>
              <p className="text-xs text-carbon-500 capitalize">{r.design_style}</p>
              <div className="flex items-center justify-between mt-2">
                <span className="text-xs text-carbon-600 capitalize">{r.condition?.split(" and")[0]}</span>
                <span className="text-xs font-mono text-accent">{r.quality_score}/10</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
