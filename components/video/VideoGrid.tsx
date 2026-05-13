'use client'

import { type Video } from '@/types'
import { VideoCard } from './VideoCard'
import { SkeletonVideoGrid } from '@/components/common/SkeletonCard'
import { EmptyState } from '@/components/common/EmptyState'
import { VideoOff } from 'lucide-react'

interface VideoGridProps {
  videos: Video[]
  loading?: boolean
  emptyTitle?: string
  emptyDescription?: string
}

export function VideoGrid({
  videos,
  loading,
  emptyTitle = 'No videos found',
  emptyDescription = 'There are no videos here yet.',
}: VideoGridProps) {
  if (loading) return <SkeletonVideoGrid />

  if (!videos.length) {
    return (
      <EmptyState
        icon={VideoOff}
        title={emptyTitle}
        description={emptyDescription}
      />
    )
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-5">
      {videos.map((video) => (
        <VideoCard key={video.id} video={video} />
      ))}
    </div>
  )
}
