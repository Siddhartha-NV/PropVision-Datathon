"use client"
import { useState } from "react"
import UploadZone from "@/components/UploadZone"
import ResultCard from "@/components/ResultCard"
import SearchBar from "@/components/SearchBar"
import SearchResults from "@/components/SearchResults"
import BatchResults from "@/components/BatchResults"
import StatsBar from "@/components/StatsBar"
import { analyzeImage, batchAnalyze } from "@/lib/api"

export default function Home() {
  const [mode, setMode] = useState<"analyze" | "search">("analyze")
  const [result, setResult] = useState<any>(null)
  const [batchResult, setBatchResult] = useState<any>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleSingleUpload = async (file: File) => {
    setLoading(true); setError(null); setResult(null); setBatchResult(null)
    try {
      const data = await analyzeImage(file)
      setResult(data)
    } catch (e: any) {
      setError(e.message || "Analysis failed")
    } finally { setLoading(false) }
  }

  const handleBatchUpload = async (files: File[]) => {
    setLoading(true); setError(null); setResult(null); setBatchResult(null)
    try {
      const data = await batchAnalyze(files)
      setBatchResult(data)
    } catch (e: any) {
      setError(e.message || "Batch analysis failed")
    } finally { setLoading(false) }
  }

  return (
    <div className="min-h-screen">
      {/* Hero */}
      <section className="relative px-6 pt-16 pb-12 max-w-6xl mx-auto">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[300px] bg-accent/5 rounded-full blur-[120px] pointer-events-none" />
        <div className="relative">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-accent/10 border border-accent/20 mb-6">
            <span className="w-1.5 h-1.5 rounded-full bg-accent animate-pulse-slow" />
            <span className="text-xs text-accent font-mono tracking-widest uppercase">AI Vision Engine Active</span>
          </div>
          <h1 className="font-display text-5xl md:text-7xl font-800 leading-[1.05] mb-4">
            Property Images,<br />
            <span className="text-accent">Intelligently Sorted.</span>
          </h1>
          <p className="text-carbon-500 text-lg max-w-xl mt-4 font-body">
            Upload property photos and let our CLIP-powered AI instantly classify room types,
            detect design styles, score image quality, and find images by natural language.
          </p>
        </div>
      </section>

      {/* Mode Toggle */}
      <section className="px-6 max-w-6xl mx-auto mb-8">
        <div className="inline-flex p-1 bg-carbon-800 rounded-xl border border-carbon-700">
          {(["analyze", "search"] as const).map((m) => (
            <button
              key={m}
              onClick={() => setMode(m)}
              className={`px-6 py-2.5 rounded-lg text-sm font-display font-600 capitalize transition-all duration-200 ${
                mode === m
                  ? "bg-accent text-carbon-950 shadow-lg"
                  : "text-carbon-500 hover:text-white"
              }`}
            >
              {m === "analyze" ? "🔬 Analyze Images" : "🔍 Semantic Search"}
            </button>
          ))}
        </div>
      </section>

      {/* Content */}
      <section className="px-6 max-w-6xl mx-auto pb-24">
        {mode === "analyze" ? (
          <>
            <UploadZone
              onSingleUpload={handleSingleUpload}
              onBatchUpload={handleBatchUpload}
              loading={loading}
            />
            {error && (
              <div className="mt-6 p-4 bg-coral/10 border border-coral/30 rounded-xl text-coral text-sm">
                ⚠ {error}
              </div>
            )}
            {loading && (
              <div className="mt-8 flex items-center gap-3 text-carbon-500">
                <div className="w-4 h-4 border-2 border-accent border-t-transparent rounded-full animate-spin" />
                <span className="font-mono text-sm">Running CLIP inference...</span>
              </div>
            )}
            {result && <ResultCard result={result} />}
            {batchResult && <BatchResults data={batchResult} />}
          </>
        ) : (
          <>
            <SearchBar />
          </>
        )}
      </section>

      {/* Stats Footer Bar */}
      <StatsBar />
    </div>
  )
}
