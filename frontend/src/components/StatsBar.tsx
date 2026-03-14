"use client"
import { useEffect, useState } from "react"
import { getAllImages, clearIndex } from "@/lib/api"

export default function StatsBar() {
  const [stats, setStats] = useState<any>(null)

  const fetchStats = async () => {
    try {
      const data = await getAllImages()
      if (data.total > 0) {
        const images = data.images || []
        const avgQ = images.reduce((s: number, i: any) => s + (i.quality_score || 0), 0) / images.length
        const rooms = [...new Set(images.map((i: any) => i.room_type))]
        setStats({ total: data.total, avgQ: avgQ.toFixed(1), rooms: rooms.length })
      } else {
        setStats({ total: 0, avgQ: "—", rooms: 0 })
      }
    } catch {}
  }

  useEffect(() => {
    fetchStats()
    const t = setInterval(fetchStats, 10000)
    return () => clearInterval(t)
  }, [])

  if (!stats) return null

  return (
    <div className="fixed bottom-0 left-0 right-0 border-t border-carbon-800 bg-carbon-950/90 backdrop-blur-xl">
      <div className="max-w-6xl mx-auto px-6 h-12 flex items-center justify-between">
        <div className="flex items-center gap-6">
          <span className="text-xs text-carbon-600 font-mono">INDEX</span>
          <span className="text-xs font-mono">
            <span className="text-accent font-600">{stats.total}</span>
            <span className="text-carbon-500"> images</span>
          </span>
          <span className="text-xs font-mono">
            <span className="text-accent font-600">{stats.avgQ}</span>
            <span className="text-carbon-500"> avg quality</span>
          </span>
          <span className="text-xs font-mono">
            <span className="text-accent font-600">{stats.rooms}</span>
            <span className="text-carbon-500"> room types</span>
          </span>
        </div>
        <div className="flex items-center gap-4">
          <button
            onClick={async () => { await clearIndex(); fetchStats() }}
            className="text-xs text-carbon-600 hover:text-coral transition-colors font-mono"
          >
            Clear index
          </button>
          <span className="flex items-center gap-1.5 text-xs text-carbon-600">
            <span className="w-1.5 h-1.5 rounded-full bg-jade" />
            CLIP ViT-B/32
          </span>
        </div>
      </div>
    </div>
  )
}
