import { createClient } from '@/lib/supabase/server'
import { VideoGrid } from '@/components/video/VideoGrid'
import { TrendingUp } from 'lucide-react'
import type { Video } from '@/types'

export const metadata = { title: 'Trending' }

export default async function TrendingPage() {
  const supabase = await createClient()
  const { data: videos } = await supabase
    .from('videos')
    .select('*, profiles(*)')
    .eq('status', 'published')
    .order('views', { ascending: false })
    .limit(40)

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center">
          <TrendingUp className="w-5 h-5 text-neutral-300" />
        </div>
        <div>
          <h1 className="text-2xl font-semibold text-white">Trending</h1>
          <p className="text-sm text-neutral-500">Most watched videos right now</p>
        </div>
      </div>
      <VideoGrid
        videos={(videos as Video[]) ?? []}
        emptyTitle="No trending videos"
        emptyDescription="Check back later for trending content."
      />
    </div>
  )
}
