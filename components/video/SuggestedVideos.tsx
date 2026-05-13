import { createClient } from '@/lib/supabase/server'
import { VideoCard } from './VideoCard'
import type { Video } from '@/types'

interface SuggestedVideosProps {
  currentVideoId: string
  tags?: string[]
}

export async function SuggestedVideos({ currentVideoId, tags }: SuggestedVideosProps) {
  const supabase = await createClient()

  let query = supabase
    .from('videos')
    .select('*, profiles(*)')
    .eq('status', 'published')
    .neq('id', currentVideoId)
    .limit(12)
    .order('views', { ascending: false })

  if (tags && tags.length > 0) {
    query = query.overlaps('tags', tags)
  }

  const { data: videos } = await query

  if (!videos || videos.length === 0) {
    const { data: fallback } = await supabase
      .from('videos')
      .select('*, profiles(*)')
      .eq('status', 'published')
      .neq('id', currentVideoId)
      .order('views', { ascending: false })
      .limit(12)

    return (
      <div className="space-y-3">
        <h3 className="text-sm font-semibold text-neutral-400 uppercase tracking-wider">Up Next</h3>
        {(fallback ?? []).map((v) => (
          <VideoCard key={v.id} video={v as Video} layout="compact" />
        ))}
      </div>
    )
  }

  return (
    <div className="space-y-3">
      <h3 className="text-sm font-semibold text-neutral-400 uppercase tracking-wider">Up Next</h3>
      {videos.map((v) => (
        <VideoCard key={v.id} video={v as Video} layout="compact" />
      ))}
    </div>
  )
}
