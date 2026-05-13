import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const q = searchParams.get('q')?.trim()
  const page = parseInt(searchParams.get('page') ?? '1')
  const limit = parseInt(searchParams.get('limit') ?? '20')

  if (!q) return NextResponse.json({ data: [], count: 0 })

  const supabase = await createClient()
  const from = (page - 1) * limit
  const to = from + limit - 1

  const { data, error, count } = await supabase
    .from('videos')
    .select('*, profiles(*)', { count: 'exact' })
    .eq('status', 'published')
    .or(
      `title.ilike.%${q}%,description.ilike.%${q}%,tags.cs.{${q}},keywords.cs.{${q}}`
    )
    .order('views', { ascending: false })
    .range(from, to)

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })

  return NextResponse.json({
    data: data ?? [],
    count: count ?? 0,
    page,
    limit,
    hasMore: (count ?? 0) > page * limit,
  })
}
