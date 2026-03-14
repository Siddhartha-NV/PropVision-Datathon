"use client"
import { useCallback, useState } from "react"
import { useDropzone } from "react-dropzone"

interface Props {
  onSingleUpload: (f: File) => void
  onBatchUpload:  (f: File[]) => void
  loading: boolean
}

export default function UploadZone({ onSingleUpload, onBatchUpload, loading }: Props) {
  const [dragActive, setDragActive] = useState(false)

  const onDrop = useCallback((accepted: File[]) => {
    if (accepted.length === 0) return
    if (accepted.length === 1) onSingleUpload(accepted[0])
    else onBatchUpload(accepted)
  }, [onSingleUpload, onBatchUpload])

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { "image/*": [".jpg", ".jpeg", ".png", ".webp"] },
    disabled: loading,
    maxFiles: 20,
  })

  return (
    <div
      {...getRootProps()}
      className={`
        relative mt-2 rounded-2xl border-2 border-dashed transition-all duration-300 cursor-pointer
        ${isDragActive
          ? "border-accent bg-accent/5 scale-[1.01]"
          : "border-carbon-700 bg-carbon-900 hover:border-carbon-600 hover:bg-carbon-800"
        }
        ${loading ? "opacity-50 cursor-not-allowed" : ""}
      `}
    >
      <input {...getInputProps()} />
      <div className="flex flex-col items-center justify-center py-16 px-8 text-center">
        <div className={`
          w-16 h-16 rounded-2xl flex items-center justify-center mb-5 transition-all
          ${isDragActive ? "bg-accent text-carbon-950 scale-110" : "bg-carbon-800 text-carbon-500"}
        `}>
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4"/>
            <polyline points="17 8 12 3 7 8"/>
            <line x1="12" y1="3" x2="12" y2="15"/>
          </svg>
        </div>
        {isDragActive ? (
          <p className="font-display text-xl text-accent font-600">Drop to analyze</p>
        ) : (
          <>
            <p className="font-display text-xl font-600 mb-2">
              Drop property images here
            </p>
            <p className="text-carbon-500 text-sm mb-4">
              Single image for deep analysis · Multiple for batch ranking
            </p>
            <div className="flex items-center gap-3">
              <span className="px-4 py-2 bg-accent text-carbon-950 rounded-lg text-sm font-display font-600">
                Browse Files
              </span>
              <span className="text-carbon-600 text-xs font-mono">JPG, PNG, WEBP · Max 20 images</span>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
