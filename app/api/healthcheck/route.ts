import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

export async function GET() {
  try {
    const supabase = await createClient()
    const { data, error } = await supabase.from('videos').select('id').limit(1)
    return NextResponse.json({
      ok: true,
      supabaseUrl: process.env.NEXT_PUBLIC_SUPABASE_URL?.substring(0, 30) + '...',
      hasKey: !!process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
      queryResult: error ? `error: ${error.message}` : `rows: ${data?.length ?? 0}`,
    })
  } catch (e) {
    return NextResponse.json({ ok: false, error: String(e) }, { status: 500 })
  }
}
