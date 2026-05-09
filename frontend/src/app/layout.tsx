import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'JPOT Analytics - Enterprise AI Data Platform',
  description: 'AI-driven enterprise data analytics platform for automated insights, forecasting, and executive reporting.',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className="antialiased bg-gray-50 dark:bg-dark-950 text-gray-900 dark:text-gray-100 min-h-screen">
        {children}
      </body>
    </html>
  )
}
