import { notFound } from 'next/navigation'
import { Suspense } from 'react'
import { createClient } from '@/lib/supabase/server'
import { VideoGrid } from '@/components/video/VideoGrid'
import { SkeletonVideoGrid } from '@/components/common/SkeletonCard'
import { ChannelHeader } from '@/components/channel/ChannelHeader'
import type { Video, User } from '@/types'
import type { Metadata } from 'next'

interface Props {
  params: Promise<{ username: string }>
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { username } = await params
  const supabase = await createClient()
  const { data } = await supabase.from('profiles').select('display_name, username').eq('username', username).single()
  if (!data) return { title: 'Channel not found' }
  return { title: `${data.display_name || data.username} — Channel` }
}

async function ChannelVideos({ userId }: { userId: string }) {
  const supabase = await createClient()
  const { data: videos } = await supabase
    .from('videos')
    .select('*, profiles(*)')
    .eq('user_id', userId)
    .eq('status', 'published')
    .order('created_at', { ascending: false })

  return (
    <VideoGrid
      videos={(videos as Video[]) ?? []}
      emptyTitle="No videos yet"
      emptyDescription="This channel hasn't uploaded any videos yet."
    />
  )
}

export default async function ChannelPage({ params }: Props) {
  const { username } = await params
  const supabase = await createClient()

  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('username', username)
    .single()

  if (!profile) notFound()

  const { data: { user: authUser } } = await supabase.auth.getUser()
  const isOwner = authUser?.id === profile.id

  const { count: videoCount } = await supabase
    .from('videos')
    .select('*', { count: 'exact', head: true })
    .eq('user_id', profile.id)
    .eq('status', 'published')

  return (
    <div className="space-y-8">
      <ChannelHeader
        profile={profile as User}
        videoCount={videoCount ?? 0}
        isOwner={isOwner}
      />
      <Suspense fallback={<SkeletonVideoGrid />}>
        <ChannelVideos userId={profile.id} />
      </Suspense>
    </div>
  )
}
