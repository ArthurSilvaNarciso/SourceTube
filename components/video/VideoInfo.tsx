'use client'

import { useState } from 'react'
import Link from 'next/link'
import { motion, AnimatePresence } from 'framer-motion'
import { ThumbsUp, Share2, MoreHorizontal, Eye, Calendar, ChevronDown, ChevronUp } from 'lucide-react'
import { type Video } from '@/types'
import { formatViews, formatRelativeTime, getInitials } from '@/lib/utils'
import { toggleLike } from '@/lib/actions/video.actions'
import { createClient } from '@/lib/supabase/client'
import toast from 'react-hot-toast'

interface VideoInfoProps {
  video: Video
  isLiked: boolean
  userId?: string
}

export function VideoInfo({ video, isLiked: initialLiked, userId }: VideoInfoProps) {
  const [liked, setLiked] = useState(initialLiked)
  const [likesCount, setLikesCount] = useState(video.likes_count)
  const [expanded, setExpanded] = useState(false)
  const channel = video.profiles

  const handleLike = async () => {
    if (!userId) {
      toast.error('Sign in to like videos')
      return
    }

    const prev = liked
    setLiked(!liked)
    setLikesCount((c) => c + (liked ? -1 : 1))

    const result = await toggleLike(video.id)
    if ('error' in result && result.error) {
      setLiked(prev)
      setLikesCount((c) => c + (liked ? 1 : -1))
      toast.error(result.error)
    }
  }

  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href)
    toast.success('Link copied to clipboard')
  }

  return (
    <div className="mt-4 space-y-4">
      {/* Title */}
      <h1 className="text-xl font-semibold text-white leading-tight">{video.title}</h1>

      {/* Meta row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-2 text-sm text-neutral-500">
          <div className="flex items-center gap-1.5">
            <Eye className="w-4 h-4" />
            {formatViews(video.views)} views
          </div>
          <span>·</span>
          <div className="flex items-center gap-1.5">
            <Calendar className="w-4 h-4" />
            {formatRelativeTime(video.created_at)}
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2">
          <motion.button
            onClick={handleLike}
            whileTap={{ scale: 0.9 }}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all ${
              liked
                ? 'bg-white text-black'
                : 'bg-white/[0.06] text-neutral-300 hover:bg-white/10 hover:text-white'
            }`}
          >
            <ThumbsUp className={`w-4 h-4 ${liked ? 'fill-black' : ''}`} />
            {likesCount > 0 ? formatViews(likesCount) : 'Like'}
          </motion.button>

          <button
            onClick={handleShare}
            className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium bg-white/[0.06] text-neutral-300 hover:bg-white/10 hover:text-white transition-all"
          >
            <Share2 className="w-4 h-4" />
            Share
          </button>
        </div>
      </div>

      {/* Divider */}
      <div className="h-px bg-white/[0.06]" />

      {/* Channel info */}
      <div className="flex items-start justify-between gap-4">
        <Link href={`/channel/${channel?.username}`} className="flex items-center gap-3 group">
          <div className="w-11 h-11 rounded-full bg-neutral-800 overflow-hidden flex-shrink-0">
            {channel?.avatar_url ? (
              <img src={channel.avatar_url} alt={channel.username} className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-sm font-semibold text-neutral-300">
                {getInitials(channel?.display_name || channel?.username || '?')}
              </div>
            )}
          </div>
          <div>
            <p className="text-sm font-semibold text-white group-hover:text-neutral-200 transition-colors">
              {channel?.display_name || channel?.username}
            </p>
            <p className="text-xs text-neutral-500">@{channel?.username}</p>
          </div>
        </Link>
      </div>

      {/* Description */}
      {video.description && (
        <div className="bg-white/[0.03] rounded-xl p-4">
          <div className={`text-sm text-neutral-400 leading-relaxed ${!expanded ? 'line-clamp-3' : ''}`}>
            {video.description}
          </div>
          {video.description.length > 200 && (
            <button
              onClick={() => setExpanded(!expanded)}
              className="flex items-center gap-1 text-xs text-neutral-500 hover:text-white mt-2 transition-colors"
            >
              {expanded ? (
                <><ChevronUp className="w-3 h-3" /> Show less</>
              ) : (
                <><ChevronDown className="w-3 h-3" /> Show more</>
              )}
            </button>
          )}
        </div>
      )}

      {/* Tags */}
      {video.tags && video.tags.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {video.tags.map((tag) => (
            <Link
              key={tag}
              href={`/search?q=${encodeURIComponent(tag)}`}
              className="px-3 py-1 rounded-full bg-white/[0.04] text-xs text-neutral-400 hover:bg-white/10 hover:text-white transition-all border border-white/[0.06]"
            >
              #{tag}
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
