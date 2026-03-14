import type { Metadata } from "next"
import "./globals.css"
import Navbar from "@/components/layout/Navbar"

export const metadata: Metadata = {
  title: "PropVision — AI Property Image Intelligence",
  description: "Autonomous visual AI that classifies, grades and semantically searches property listing images",
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-carbon-950 text-white">
        <Navbar />
        <main className="pt-16">{children}</main>
      </body>
    </html>
  )
}
