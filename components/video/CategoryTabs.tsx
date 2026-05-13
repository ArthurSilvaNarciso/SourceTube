'use client'

import { useRouter, useSearchParams } from 'next/navigation'
import { motion } from 'framer-motion'
import { cn } from '@/lib/utils'

const sortOptions = [
  { value: 'newest', label: 'New' },
  { value: 'popular', label: 'Popular' },
  { value: 'trending', label: 'Trending' },
]

const categories = [
  'All', 'Technology', 'Gaming', 'Music', 'Film', 'Education', 'Science', 'Sports',
]

interface CategoryTabsProps {
  currentSort: string
  currentCategory?: string
}

export function CategoryTabs({ currentSort, currentCategory }: CategoryTabsProps) {
  const router = useRouter()
  const searchParams = useSearchParams()

  const navigate = (params: Record<string, string | undefined>) => {
    const sp = new URLSearchParams(searchParams.toString())
    Object.entries(params).forEach(([key, value]) => {
      if (value) sp.set(key, value)
      else sp.delete(key)
    })
    router.push(`/?${sp.toString()}`)
  }

  return (
    <div className="space-y-4">
      {/* Sort tabs */}
      <div className="flex gap-2">
        {sortOptions.map((opt) => (
          <button
            key={opt.value}
            onClick={() => navigate({ sort: opt.value })}
            className={cn(
              'relative px-4 py-2 rounded-lg text-sm font-medium transition-colors',
              currentSort === opt.value
                ? 'text-white'
                : 'text-neutral-500 hover:text-neutral-300'
            )}
          >
            {currentSort === opt.value && (
              <motion.div
                layoutId="sort-indicator"
                className="absolute inset-0 bg-white/10 rounded-lg"
              />
            )}
            <span className="relative">{opt.label}</span>
          </button>
        ))}
      </div>

      {/* Category chips */}
      <div className="flex gap-2 flex-wrap">
        {categories.map((cat) => {
          const val = cat === 'All' ? undefined : cat.toLowerCase()
          const active = cat === 'All' ? !currentCategory : currentCategory === val

          return (
            <button
              key={cat}
              onClick={() => navigate({ category: val })}
              className={cn(
                'px-3 py-1.5 rounded-full text-xs font-medium transition-all',
                active
                  ? 'bg-white text-black'
                  : 'bg-white/[0.06] text-neutral-400 hover:bg-white/10 hover:text-white'
              )}
            >
              {cat}
            </button>
          )
        })}
      </div>
    </div>
  )
}
