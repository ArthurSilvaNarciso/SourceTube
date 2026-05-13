import { Suspense } from 'react'
import { createClient } from '@/lib/supabase/server'
import { VideoCard } from '@/components/video/VideoCard'
import { SkeletonVideoGrid } from '@/components/common/SkeletonCard'
import { EmptyState } from '@/components/common/EmptyState'
import { SearchX } from 'lucide-react'
import type { Video } from '@/types'
import type { Metadata } from 'next'

interface Props {
  searchParams: Promise<{ q?: string; category?: string }>
}

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const params = await searchParams
  return {
    title: params.q ? `"${params.q}" — Search` : 'Search',
  }
}

async function SearchResults({ q, category }: { q: string; category?: string }) {
  const supabase = await createClient()

  let query = supabase
    .from('videos')
    .select('*, profiles(*)')
    .eq('status', 'published')
    .order('views', { ascending: false })
    .limit(40)

  if (q) {
    query = query.or(`title.ilike.%${q}%,description.ilike.%${q}%`)
  }
  if (category) {
    query = query.contains('tags', [category])
  }

  const { data: videos } = await query

  if (!videos || videos.length === 0) {
    return (
      <EmptyState
        icon={SearchX}
        title={`No results for "${q || category}"`}
        description="Try different keywords or browse our categories."
      />
    )
  }

  return (
    <div>
      <p className="text-sm text-neutral-500 mb-6">
        {videos.length} result{videos.length !== 1 ? 's' : ''} for{' '}
        <span className="text-neutral-200">&quot;{q || category}&quot;</span>
      </p>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
        {videos.map((video) => (
          <VideoCard key={video.id} video={video as Video} />
        ))}
      </div>
    </div>
  )
}

export default async function SearchPage({ searchParams }: Props) {
  const params = await searchParams
  const q = params.q?.trim() ?? ''
  const category = params.category

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-semibold text-white">
          {q ? (
            <>Search: <span className="text-neutral-400">{q}</span></>
          ) : category ? (
            <>Category: <span className="text-neutral-400 capitalize">{category}</span></>
          ) : (
            'Browse all'
          )}
        </h1>
      </div>

      <Suspense fallback={<SkeletonVideoGrid />}>
        <SearchResults q={q} category={category} />
      </Suspense>
    </div>
  )
}
