'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Home, TrendingUp, Clock, ThumbsUp, Flame,
  Compass, Film, Music, Gamepad2, Code2, Lightbulb,
  BookOpen, Upload, User, Hash
} from 'lucide-react'
import { useUIStore, useAuthStore } from '@/store'
import { cn } from '@/lib/utils'

const mainNav = [
  { href: '/', icon: Home, label: 'Home' },
  { href: '/trending', icon: TrendingUp, label: 'Trending' },
  { href: '/explore', icon: Compass, label: 'Explore' },
]

const userNav = [
  { href: '/history', icon: Clock, label: 'Watch History' },
  { href: '/liked', icon: ThumbsUp, label: 'Liked Videos' },
]

const categories = [
  { href: '/search?category=technology', icon: Code2, label: 'Technology' },
  { href: '/search?category=gaming', icon: Gamepad2, label: 'Gaming' },
  { href: '/search?category=music', icon: Music, label: 'Music' },
  { href: '/search?category=film', icon: Film, label: 'Film & TV' },
  { href: '/search?category=education', icon: BookOpen, label: 'Education' },
  { href: '/search?category=science', icon: Lightbulb, label: 'Science' },
  { href: '/search?category=trending', icon: Flame, label: 'Hot Topics' },
  { href: '/search?category=topics', icon: Hash, label: 'All Topics' },
]

interface NavItemProps {
  href: string
  icon: React.ElementType
  label: string
  collapsed: boolean
}

function NavItem({ href, icon: Icon, label, collapsed }: NavItemProps) {
  const pathname = usePathname()
  const isActive = pathname === href || (href !== '/' && pathname.startsWith(href))

  return (
    <Link
      href={href}
      className={cn(
        'flex items-center gap-3 px-3 py-2 rounded-lg transition-all duration-150 text-sm font-medium group',
        collapsed ? 'justify-center' : '',
        isActive
          ? 'bg-white/10 text-white'
          : 'text-neutral-400 hover:text-white hover:bg-white/5'
      )}
      title={collapsed ? label : undefined}
    >
      <Icon className={cn('flex-shrink-0', collapsed ? 'w-5 h-5' : 'w-4 h-4')} />
      {!collapsed && <span>{label}</span>}
    </Link>
  )
}

export function Sidebar() {
  const { sidebarOpen } = useUIStore()
  const { user } = useAuthStore()
  const collapsed = !sidebarOpen

  return (
    <>
      {/* Desktop sidebar */}
      <motion.aside
        animate={{ width: collapsed ? 72 : 240 }}
        transition={{ duration: 0.2, ease: 'easeInOut' }}
        className="hidden md:flex flex-col fixed left-0 top-16 bottom-0 z-40 bg-[#0a0a0a] border-r border-white/[0.06] overflow-hidden"
      >
        <div className="flex-1 overflow-y-auto overflow-x-hidden no-scrollbar py-3 px-2">
          {/* Main nav */}
          <div className="flex flex-col gap-0.5">
            {mainNav.map((item) => (
              <NavItem key={item.href} {...item} collapsed={collapsed} />
            ))}
          </div>

          {!collapsed && (
            <div className="mt-4 mb-2 px-3">
              <div className="h-px bg-white/[0.06]" />
            </div>
          )}

          {/* User nav - only when logged in */}
          {user && (
            <>
              {collapsed && <div className="my-2 mx-3 h-px bg-white/[0.06]" />}
              <div className="flex flex-col gap-0.5 mt-2">
                <Link
                  href={`/channel/${user.username}`}
                  className={cn(
                    'flex items-center gap-3 px-3 py-2 rounded-lg transition-all text-sm font-medium text-neutral-400 hover:text-white hover:bg-white/5',
                    collapsed ? 'justify-center' : ''
                  )}
                >
                  <User className={cn('flex-shrink-0', collapsed ? 'w-5 h-5' : 'w-4 h-4')} />
                  {!collapsed && <span>Your Channel</span>}
                </Link>
                {userNav.map((item) => (
                  <NavItem key={item.href} {...item} collapsed={collapsed} />
                ))}
                <Link
                  href="/upload"
                  className={cn(
                    'flex items-center gap-3 px-3 py-2 rounded-lg transition-all text-sm font-medium text-neutral-400 hover:text-white hover:bg-white/5',
                    collapsed ? 'justify-center' : ''
                  )}
                >
                  <Upload className={cn('flex-shrink-0', collapsed ? 'w-5 h-5' : 'w-4 h-4')} />
                  {!collapsed && <span>Upload</span>}
                </Link>
              </div>
            </>
          )}

          {/* Categories */}
          {!collapsed && (
            <>
              <div className="mt-4 mb-2 px-3">
                <div className="h-px bg-white/[0.06]" />
                <p className="text-xs font-medium text-neutral-600 mt-3 mb-2 uppercase tracking-wider">
                  Explore
                </p>
              </div>
              <div className="flex flex-col gap-0.5">
                {categories.map((item) => (
                  <NavItem key={item.href} {...item} collapsed={false} />
                ))}
              </div>
            </>
          )}

          {collapsed && (
            <>
              <div className="my-2 mx-3 h-px bg-white/[0.06]" />
              <div className="flex flex-col gap-0.5">
                {categories.slice(0, 4).map((item) => (
                  <NavItem key={item.href} {...item} collapsed={true} />
                ))}
              </div>
            </>
          )}
        </div>

        {/* Bottom branding */}
        {!collapsed && (
          <div className="px-4 py-3 border-t border-white/[0.06]">
            <p className="text-xs text-neutral-600">© 2026 SourceTube</p>
          </div>
        )}
      </motion.aside>

      {/* Mobile overlay sidebar */}
      <AnimatePresence>
        {sidebarOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="md:hidden fixed inset-0 z-40 bg-black/60 backdrop-blur-sm"
              onClick={() => useUIStore.getState().setSidebarOpen(false)}
            />
            <motion.aside
              initial={{ x: -240 }}
              animate={{ x: 0 }}
              exit={{ x: -240 }}
              transition={{ type: 'spring', damping: 30, stiffness: 300 }}
              className="md:hidden fixed left-0 top-16 bottom-0 w-60 z-50 bg-[#111] border-r border-white/[0.06] overflow-y-auto no-scrollbar py-3 px-2"
            >
              <div className="flex flex-col gap-0.5">
                {mainNav.map((item) => (
                  <NavItem key={item.href} {...item} collapsed={false} />
                ))}
              </div>
              <div className="mt-4 mb-2 px-3">
                <div className="h-px bg-white/[0.06]" />
              </div>
              {user && (
                <div className="flex flex-col gap-0.5">
                  {userNav.map((item) => (
                    <NavItem key={item.href} {...item} collapsed={false} />
                  ))}
                </div>
              )}
              <div className="mt-4 mb-2 px-3">
                <div className="h-px bg-white/[0.06]" />
                <p className="text-xs font-medium text-neutral-600 mt-3 mb-2 uppercase tracking-wider">
                  Explore
                </p>
              </div>
              <div className="flex flex-col gap-0.5">
                {categories.map((item) => (
                  <NavItem key={item.href} {...item} collapsed={false} />
                ))}
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  )
}
