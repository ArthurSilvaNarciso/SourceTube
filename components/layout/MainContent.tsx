'use client'

import { motion } from 'framer-motion'
import { useUIStore } from '@/store'

export function MainContent({ children }: { children: React.ReactNode }) {
  const { sidebarOpen } = useUIStore()

  return (
    <>
      {/* Desktop: animated margin */}
      <motion.main
        animate={{ marginLeft: sidebarOpen ? 240 : 72 }}
        transition={{ duration: 0.2, ease: 'easeInOut' }}
        className="hidden md:block pt-16 min-h-screen"
      >
        <div className="px-6 py-6 max-w-[1800px]">{children}</div>
      </motion.main>

      {/* Mobile: no margin */}
      <main className="md:hidden pt-16 min-h-screen">
        <div className="px-4 py-4">{children}</div>
      </main>
    </>
  )
}
