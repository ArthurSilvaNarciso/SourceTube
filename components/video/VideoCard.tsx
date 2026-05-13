'use client'

import Link from 'next/link'
import { useState } from 'react'
import { motion } from 'framer-motion'
import { Play } from 'lucide-react'
import { type Video } from '@/types'
import { formatViews, formatDuration, formatRelativeTime, getInitials, cn } from '@/lib/utils'

interface VideoCardProps {
  video: Video
  layout?: 'grid' | 'list' | 'compact'
}

export function VideoCard({ video, layout = 'grid' }: VideoCardProps) {
  const [imageLoaded, setImageLoaded] = useState(false)
  const [hovered, setHovered] = useState(false)

  const channel = video.profiles

  if (layout === 'compact') {
    return (
      <Link href={`/watch/${video.id}`} className="flex gap-3 group">
        <div className="relative flex-shrink-0 w-40 aspect-video rounded-lg overflow-hidden bg-neutral-900">
          {video.thumbnail_url ? (
            <img
              src={video.thumbnail_url}
              alt={video.title}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
              onLoad={() => setImageLoaded(true)}
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-neutral-800 to-neutral-900 flex items-center justify-center">
              <Play className="w-6 h-6 text-neutral-600" />
            </div>
          )}
          {video.duration && (
            <span className="absolute bottom-1 right-1 bg-black/80 text-white text-xs px-1.5 py-0.5 rounded font-mono">
              {formatDuration(video.duration)}
            </span>
          )}
        </div>
        <div className="flex-1 min-w-0">
          <h3 className="text-sm font-medium text-white line-clamp-2 group-hover:text-neutral-200 transition-colors leading-snug">
            {video.title}
          </h3>
          <p className="text-xs text-neutral-500 mt-1">{channel?.display_name || channel?.username}</p>
          <p className="text-xs text-neutral-600 mt-0.5">
            {formatViews(video.views)} views · {formatRelativeTime(video.created_at)}
          </p>
        </div>
      </Link>
    )
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -2 }}
      transition={{ duration: 0.2 }}
      onHoverStart={() => setHovered(true)}
      onHoverEnd={() => setHovered(false)}
    >
      <Link href={`/watch/${video.id}`} className="flex flex-col gap-3 group">
        {/* Thumbnail */}
        <div className="relative aspect-video rounded-xl overflow-hidden bg-neutral-900">
          {!imageLoaded && <div className="skeleton absolute inset-0" />}
          {video.thumbnail_url ? (
            <img
              src={video.thumbnail_url}
              alt={video.title}
              className={cn(
                'w-full h-full object-cover transition-all duration-500',
                hovered ? 'scale-105' : 'scale-100',
                imageLoaded ? 'opacity-100' : 'opacity-0'
              )}
              onLoad={() => setImageLoaded(true)}
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-neutral-800 to-neutral-900 flex items-center justify-center">
              <Play className="w-10 h-10 text-neutral-700" />
            </div>
          )}

          {/* Duration badge */}
          {video.duration && (
            <span className="absolute bottom-2 right-2 bg-black/85 text-white text-xs px-1.5 py-0.5 rounded font-mono tracking-tight">
              {formatDuration(video.duration)}
            </span>
          )}

          {/* Play overlay */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: hovered ? 1 : 0 }}
            className="absolute inset-0 flex items-center justify-center bg-black/20"
          >
            <div className="w-12 h-12 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center">
              <Play className="w-5 h-5 text-white fill-white" />
            </div>
          </motion.div>
        </div>

        {/* Info */}
        <div className="flex gap-3">
          {/* Avatar */}
          <Link
            href={`/channel/${channel?.username}`}
            onClick={(e) => e.stopPropagation()}
            className="flex-shrink-0 w-9 h-9 rounded-full bg-neutral-800 overflow-hidden hover:ring-2 hover:ring-white/20 transition-all"
          >
            {channel?.avatar_url ? (
              <img src={channel.avatar_url} alt={channel.username} className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-xs font-semibold text-neutral-300">
                {getInitials(channel?.display_name || channel?.username || '?')}
              </div>
            )}
          </Link>

          <div className="flex-1 min-w-0">
            <h3 className="text-sm font-medium text-white line-clamp-2 leading-snug group-hover:text-neutral-200 transition-colors">
              {video.title}
            </h3>
            <Link
              href={`/channel/${channel?.username}`}
              onClick={(e) => e.stopPropagation()}
              className="text-xs text-neutral-500 hover:text-neutral-300 transition-colors mt-1 block"
            >
              {channel?.display_name || channel?.username}
            </Link>
            <p className="text-xs text-neutral-600 mt-0.5">
              {formatViews(video.views)} views · {formatRelativeTime(video.created_at)}
            </p>
          </div>
        </div>
      </Link>
    </motion.div>
  )
}
