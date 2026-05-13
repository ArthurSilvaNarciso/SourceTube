import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const page = parseInt(searchParams.get('page') ?? '1')
  const limit = parseInt(searchParams.get('limit') ?? '20')
  const sort = searchParams.get('sort') ?? 'newest'
  const category = searchParams.get('category')
  const userId = searchParams.get('userId')

  const supabase = await createClient()
  const from = (page - 1) * limit
  const to = from + limit - 1

  let query = supabase
    .from('videos')
    .select('*, profiles(*)', { count: 'exact' })
    .eq('status', 'published')
    .range(from, to)

  if (userId) query = query.eq('user_id', userId)
  if (category) query = query.contains('tags', [category])

  switch (sort) {
    case 'popular': query = query.order('views', { ascending: false }); break
    case 'trending': query = query.order('likes_count', { ascending: false }); break
    case 'oldest': query = query.order('created_at', { ascending: true }); break
    default: query = query.order('created_at', { ascending: false })
  }

  const { data, error, count } = await query

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })

  return NextResponse.json({
    data: data ?? [],
    count: count ?? 0,
    page,
    limit,
    hasMore: (count ?? 0) > page * limit,
  })
}
