import { Suspense } from 'react'
import { createClient } from '@/lib/supabase/server'
import { VideoGrid } from '@/components/video/VideoGrid'
import { SkeletonVideoGrid } from '@/components/common/SkeletonCard'
import { CategoryTabs } from '@/components/video/CategoryTabs'
import { HeroSection } from '@/components/video/HeroSection'
import type { Video } from '@/types'

async function VideoFeed({ sort }: { sort: string }) {
  try {
    const supabase = await createClient()

    const { data: videos, error } = await supabase
      .from('videos')
      .select('*, profiles(*)')
      .eq('status', 'published')
      .order(sort === 'popular' ? 'views' : 'created_at', { ascending: false })
      .limit(20)

    if (error) console.error('VideoFeed error:', error.message)

    return (
      <VideoGrid
        videos={(videos as Video[]) ?? []}
        emptyTitle="No videos yet"
        emptyDescription="Be the first to upload a video to SourceTube!"
      />
    )
  } catch {
    return (
      <VideoGrid
        videos={[]}
        emptyTitle="No videos yet"
        emptyDescription="Be the first to upload a video to SourceTube!"
      />
    )
  }
}

export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<{ sort?: string; category?: string }>
}) {
  const params = await searchParams
  const sort = params.sort ?? 'newest'
  const category = params.category

  let featured: Video[] | null = null
  try {
    const supabase = await createClient()
    const { data } = await supabase
      .from('videos')
      .select('*, profiles(*)')
      .eq('status', 'published')
      .order('views', { ascending: false })
      .limit(1)
    featured = data as Video[]
  } catch {
    // featured stays null — hero section won't render
  }

  return (
    <div className="space-y-8">
      {/* Hero / Featured */}
      {featured && featured.length > 0 && (
        <HeroSection video={featured[0] as Video} />
      )}

      {/* Category filter — Suspense required by Next.js for useSearchParams() */}
      <Suspense fallback={<div className="h-20" />}>
        <CategoryTabs currentSort={sort} currentCategory={category} />
      </Suspense>

      {/* Video grid */}
      <Suspense fallback={<SkeletonVideoGrid />}>
        <VideoFeed sort={sort} />
      </Suspense>
    </div>
  )
}
