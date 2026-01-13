import type { Metadata } from "next"
import { GeistMono } from "geist/font/mono"
import "./globals.css"

export const metadata: Metadata = {
  title: "Notes",
  description: "Collaborative note-taking",
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className="dark">
      <body className={`${GeistMono.variable} font-mono antialiased`}>
        {children}
      </body>
    </html>
  )
}
