import type { Metadata, Viewport } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import { Providers } from '@/components/common/Providers'

const inter = Inter({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-inter',
})

export const metadata: Metadata = {
  title: {
    default: 'SourceTube — Stream the Future',
    template: '%s | SourceTube',
  },
  description:
    'SourceTube is a next-generation video platform for creators and viewers. Upload, discover, and share incredible content.',
  keywords: ['video', 'streaming', 'content', 'creators', 'upload', 'watch'],
  authors: [{ name: 'SourceTube' }],
  creator: 'SourceTube',
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: process.env.NEXT_PUBLIC_SITE_URL,
    siteName: 'SourceTube',
    title: 'SourceTube — Stream the Future',
    description: 'Next-generation video platform for creators and viewers.',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'SourceTube — Stream the Future',
    description: 'Next-generation video platform for creators and viewers.',
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true },
  },
}

export const viewport: Viewport = {
  themeColor: '#0a0a0a',
  width: 'device-width',
  initialScale: 1,
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} dark`} suppressHydrationWarning>
      <body className="min-h-screen bg-[#0a0a0a] text-[#fafafa] antialiased">
        <Providers>{children}</Providers>
      </body>
    </html>
  )
}
