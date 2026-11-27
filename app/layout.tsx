import { Analytics } from '@vercel/analytics/next'
import type { Metadata, Viewport } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Sisira — Tic-Tac-Toe',
  description: 'A little strategy, a little luck. Play a beautifully simple game of tic-tac-toe solo or with a friend.',
  generator: 'v0.app',
  
}

export const viewport: Viewport = {
  colorScheme: 'light',
  themeColor: '#f6f5f0',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en">
      <body className="antialiased">
        {children}
        {process.env.NODE_ENV === 'production' && <Analytics />}
      </body>
    </html>
  )
}
