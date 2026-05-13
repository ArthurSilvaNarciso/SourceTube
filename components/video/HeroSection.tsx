'use client'

import Link from 'next/link'
import { motion } from 'framer-motion'
import { Play, Eye } from 'lucide-react'
import { type Video } from '@/types'
import { formatViews, formatRelativeTime } from '@/lib/utils'

interface HeroSectionProps {
  video: Video
}

export function HeroSection({ video }: HeroSectionProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="relative rounded-2xl overflow-hidden"
    >
      <Link href={`/watch/${video.id}`} className="block group">
        {/* Background thumbnail */}
        <div className="relative aspect-[21/9] sm:aspect-[21/8] bg-neutral-900 overflow-hidden">
          {video.thumbnail_url ? (
            <img
              src={video.thumbnail_url}
              alt={video.title}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-neutral-800 to-neutral-900" />
          )}

          {/* Gradient overlay */}
          <div className="absolute inset-0 bg-gradient-to-r from-black/90 via-black/40 to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />

          {/* Content */}
          <div className="absolute inset-0 flex items-end p-6 sm:p-10">
            <div className="max-w-2xl">
              <div className="flex items-center gap-2 mb-3">
                <span className="px-2 py-0.5 bg-white/10 text-white text-xs rounded-full font-medium backdrop-blur-sm">
                  Featured
                </span>
              </div>
              <h2 className="text-xl sm:text-3xl font-bold text-white leading-tight mb-3 line-clamp-2">
                {video.title}
              </h2>
              {video.description && (
                <p className="text-sm text-neutral-300 line-clamp-2 mb-4 hidden sm:block max-w-lg">
                  {video.description}
                </p>
              )}
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2 bg-white text-black px-4 py-2 rounded-xl text-sm font-medium group-hover:bg-neutral-200 transition-colors">
                  <Play className="w-4 h-4 fill-black" />
                  Watch now
                </div>
                <div className="flex items-center gap-1.5 text-neutral-400 text-sm">
                  <Eye className="w-4 h-4" />
                  {formatViews(video.views)}
                </div>
                <span className="text-neutral-500 text-sm">{formatRelativeTime(video.created_at)}</span>
              </div>
            </div>
          </div>
        </div>
      </Link>
    </motion.div>
  )
}
