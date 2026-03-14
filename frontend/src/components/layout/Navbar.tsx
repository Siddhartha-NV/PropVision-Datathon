"use client"
import Link from "next/link"
import { usePathname } from "next/navigation"

export default function Navbar() {
  return (
    <nav className="fixed top-0 left-0 right-0 z-50 border-b border-carbon-800 bg-carbon-950/80 backdrop-blur-xl">
      <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2">
          <div className="w-7 h-7 bg-accent rounded-md flex items-center justify-center">
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
              <rect x="1" y="1" width="5" height="5" rx="1" fill="#080808"/>
              <rect x="8" y="1" width="5" height="5" rx="1" fill="#080808"/>
              <rect x="1" y="8" width="5" height="5" rx="1" fill="#080808"/>
              <rect x="8" y="8" width="5" height="5" rx="1" fill="#080808" opacity="0.4"/>
            </svg>
          </div>
          <span className="font-display font-700 text-lg tracking-tight">
            Prop<span className="text-accent">Vision</span>
          </span>
        </Link>
        <div className="flex items-center gap-6 text-sm text-carbon-500">
          <a href="http://localhost:8000/docs" target="_blank"
             className="hover:text-white transition-colors font-mono text-xs">
            API Docs ↗
          </a>
          <span className="flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-jade animate-pulse-slow" />
            <span className="text-xs">All systems live</span>
          </span>
        </div>
      </div>
    </nav>
  )
}
