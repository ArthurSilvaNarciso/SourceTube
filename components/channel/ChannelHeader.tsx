'use client'

import Link from 'next/link'
import { motion } from 'framer-motion'
import { Upload, Settings, Users, Video, Calendar } from 'lucide-react'
import { type User } from '@/types'
import { formatViews, formatRelativeTime, getInitials } from '@/lib/utils'

interface ChannelHeaderProps {
  profile: User
  videoCount: number
  isOwner: boolean
}

export function ChannelHeader({ profile, videoCount, isOwner }: ChannelHeaderProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6"
    >
      {/* Banner */}
      <div className="h-32 sm:h-48 rounded-2xl bg-gradient-to-br from-neutral-800 via-neutral-900 to-neutral-800 overflow-hidden">
        <div className="w-full h-full bg-[radial-gradient(ellipse_at_top_right,rgba(255,255,255,0.05),transparent)]" />
      </div>

      {/* Profile section */}
      <div className="flex flex-col sm:flex-row sm:items-end gap-4 -mt-12 sm:-mt-16 px-2">
        {/* Avatar */}
        <div className="w-20 h-20 sm:w-28 sm:h-28 rounded-2xl bg-neutral-800 overflow-hidden border-4 border-[#0a0a0a] flex-shrink-0">
          {profile.avatar_url ? (
            <img src={profile.avatar_url} alt={profile.username} className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-2xl font-bold text-neutral-300">
              {getInitials(profile.display_name || profile.username)}
            </div>
          )}
        </div>

        <div className="flex-1 min-w-0 sm:pb-2">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div>
              <h1 className="text-2xl font-bold text-white">
                {profile.display_name || profile.username}
              </h1>
              <p className="text-neutral-500 text-sm">@{profile.username}</p>
            </div>

            {isOwner && (
              <div className="flex items-center gap-2">
                <Link
                  href="/upload"
                  className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white text-black text-sm font-medium hover:bg-neutral-200 transition-colors"
                >
                  <Upload className="w-4 h-4" />
                  Upload
                </Link>
                <Link
                  href="/settings"
                  className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white/[0.06] text-neutral-300 text-sm font-medium hover:bg-white/10 hover:text-white transition-colors"
                >
                  <Settings className="w-4 h-4" />
                  Settings
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="flex items-center gap-6 px-2">
        <div className="flex items-center gap-2 text-sm text-neutral-400">
          <Video className="w-4 h-4" />
          <span>{videoCount} video{videoCount !== 1 ? 's' : ''}</span>
        </div>
        <div className="flex items-center gap-2 text-sm text-neutral-400">
          <Users className="w-4 h-4" />
          <span>{formatViews(profile.subscriber_count ?? 0)} subscribers</span>
        </div>
        <div className="flex items-center gap-2 text-sm text-neutral-400">
          <Calendar className="w-4 h-4" />
          <span>Joined {formatRelativeTime(profile.created_at)}</span>
        </div>
      </div>

      {/* Bio */}
      {profile.bio && (
        <p className="text-sm text-neutral-400 leading-relaxed max-w-2xl px-2">{profile.bio}</p>
      )}

      <div className="h-px bg-white/[0.06]" />
    </motion.div>
  )
}
