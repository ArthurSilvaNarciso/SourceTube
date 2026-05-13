import { notFound } from 'next/navigation'
import { Suspense } from 'react'
import { createClient } from '@/lib/supabase/server'
import { VideoPlayer } from '@/components/video/VideoPlayer'
import { VideoInfo } from '@/components/video/VideoInfo'
import { CommentSection } from '@/components/comments/CommentSection'
import { SuggestedVideos } from '@/components/video/SuggestedVideos'
import { SkeletonWatchPage } from '@/components/common/SkeletonCard'
import { incrementViews } from '@/lib/actions/video.actions'
import type { Metadata } from 'next'
import type { Video } from '@/types'

interface Props {
  params: Promise<{ id: string }>
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params
  const supabase = await createClient()
  const { data: video } = await supabase
    .from('videos')
    .select('title, description, thumbnail_url')
    .eq('id', id)
    .single()

  if (!video) return { title: 'Video not found' }

  return {
    title: video.title,
    description: video.description ?? undefined,
    openGraph: {
      title: video.title,
      description: video.description ?? undefined,
      images: video.thumbnail_url ? [video.thumbnail_url] : [],
    },
  }
}

async function WatchContent({ id }: { id: string }) {
  const supabase = await createClient()

  const { data: video, error } = await supabase
    .from('videos')
    .select('*, profiles(*)')
    .eq('id', id)
    .eq('status', 'published')
    .single()

  if (error || !video) notFound()

  // Increment views (fire-and-forget)
  incrementViews(id).catch(() => {})

  // Get auth user for like state
  const { data: { user } } = await supabase.auth.getUser()
  let isLiked = false
  if (user) {
    const { data: like } = await supabase
      .from('likes')
      .select('id')
      .eq('user_id', user.id)
      .eq('video_id', id)
      .single()
    isLiked = !!like
  }

  return (
    <div className="flex flex-col xl:flex-row gap-6">
      {/* Main content */}
      <div className="flex-1 min-w-0">
        <VideoPlayer
          src={video.video_url}
          poster={video.thumbnail_url ?? undefined}
          title={video.title}
        />
        <VideoInfo video={video as Video} isLiked={isLiked} userId={user?.id} />
        <div className="mt-8">
          <CommentSection videoId={id} userId={user?.id} />
        </div>
      </div>

      {/* Sidebar */}
      <div className="xl:w-96 flex-shrink-0">
        <SuggestedVideos currentVideoId={id} tags={video.tags} />
      </div>
    </div>
  )
}

export default async function WatchPage({ params }: Props) {
  const { id } = await params

  return (
    <Suspense fallback={<SkeletonWatchPage />}>
      <WatchContent id={id} />
    </Suspense>
  )
}
