import { Suspense } from 'react'
import { createClient } from '@/lib/supabase/server'
import { VideoGrid } from '@/components/video/VideoGrid'
import { SkeletonVideoGrid } from '@/components/common/SkeletonCard'
import { CategoryTabs } from '@/components/video/CategoryTabs'
import { HeroSection } from '@/components/video/HeroSection'
import type { Video } from '@/types'

async function VideoFeed({ sort }: { sort: string }) {
  const supabase = await createClient()

  const { data: videos } = await supabase
    .from('videos')
    .select('*, profiles(*)')
    .eq('status', 'published')
    .order(sort === 'popular' ? 'views' : 'created_at', { ascending: false })
    .limit(20)

  return (
    <VideoGrid
      videos={(videos as Video[]) ?? []}
      emptyTitle="No videos yet"
      emptyDescription="Be the first to upload a video to SourceTube!"
    />
  )
}

export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<{ sort?: string; category?: string }>
}) {
  const params = await searchParams
  const sort = params.sort ?? 'newest'
  const category = params.category

  const supabase = await createClient()
  let query = supabase
    .from('videos')
    .select('*, profiles(*)')
    .eq('status', 'published')
    .order('views', { ascending: false })
    .limit(1)

  const { data: featured } = await query

  return (
    <div className="space-y-8">
      {/* Hero / Featured */}
      {featured && featured.length > 0 && (
        <HeroSection video={featured[0] as Video} />
      )}

      {/* Category filter */}
      <CategoryTabs currentSort={sort} currentCategory={category} />

      {/* Video grid */}
      <Suspense fallback={<SkeletonVideoGrid />}>
        <VideoFeed sort={sort} />
      </Suspense>
    </div>
  )
}
