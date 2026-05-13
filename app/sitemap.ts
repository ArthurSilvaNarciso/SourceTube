import { MetadataRoute } from 'next'
import { createClient } from '@/lib/supabase/server'

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://sourcetube.vercel.app'
  const supabase = await createClient()

  const { data: videos } = await supabase
    .from('videos')
    .select('id, updated_at')
    .eq('status', 'published')
    .order('created_at', { ascending: false })
    .limit(1000)

  const videoUrls = (videos ?? []).map((v) => ({
    url: `${baseUrl}/watch/${v.id}`,
    lastModified: new Date(v.updated_at),
    changeFrequency: 'weekly' as const,
    priority: 0.8,
  }))

  return [
    { url: baseUrl, lastModified: new Date(), changeFrequency: 'daily', priority: 1 },
    { url: `${baseUrl}/trending`, lastModified: new Date(), changeFrequency: 'hourly', priority: 0.9 },
    { url: `${baseUrl}/search`, lastModified: new Date(), changeFrequency: 'daily', priority: 0.7 },
    ...videoUrls,
  ]
}
