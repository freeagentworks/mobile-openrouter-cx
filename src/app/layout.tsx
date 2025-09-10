import type { Metadata } from 'next'
import '../styles/globals.css'

export const metadata: Metadata = {
  title: 'OpenRouter Chat',
  description: 'Privacy-first AI chat via OpenRouter',
  metadataBase: typeof process !== 'undefined' && process.env.NEXT_PUBLIC_SITE_URL
    ? new URL(process.env.NEXT_PUBLIC_SITE_URL)
    : new URL('http://localhost:3000'),
  icons: {
    icon: '/chatcx.png',
    apple: '/chatcx.png',
    shortcut: '/chatcx.png',
  },
  openGraph: {
    type: 'website',
    title: 'OpenRouter Chat',
    description: 'Privacy-first AI chat via OpenRouter',
    images: [
      {
        url: '/chatcx.png',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'OpenRouter Chat',
    description: 'Privacy-first AI chat via OpenRouter',
    images: ['/chatcx.png'],
  },
}

export const viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
} as const

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ja" suppressHydrationWarning>
      <body suppressHydrationWarning>
        <div className="mx-auto max-w-screen-sm min-h-screen flex flex-col">
          <header className="sticky top-0 z-20 bg-white/80 dark:bg-neutral-950/80 backdrop-blur border-b border-neutral-200 dark:border-neutral-800 h-12">
            <div className="px-4 h-full flex items-center justify-between">
              <div className="font-semibold">OpenRouter Chat</div>
              <a href="/settings" className="text-sm text-neutral-500 hover:text-neutral-900 dark:hover:text-neutral-100">設定</a>
            </div>
          </header>
          <main className="flex-1 min-h-0">{children}</main>
          <footer className="sticky bottom-0 border-t border-neutral-200 dark:border-neutral-800 bg-white/80 dark:bg-neutral-950/80 backdrop-blur" style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}>
            <nav className="grid grid-cols-3 text-sm h-12">
              <a href="/chat" className="h-full flex items-center justify-center hover:bg-neutral-50 dark:hover:bg-neutral-900">チャット</a>
              <a href="/guide" className="h-full flex items-center justify-center hover:bg-neutral-50 dark:hover:bg-neutral-900">使い方</a>
              <a href="/settings" className="h-full flex items-center justify-center hover:bg-neutral-50 dark:hover:bg-neutral-900">設定</a>
            </nav>
          </footer>
        </div>
      </body>
    </html>
  )
}
