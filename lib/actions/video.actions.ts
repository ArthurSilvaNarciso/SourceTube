'use server'

import { createClient } from '@/lib/supabase/server'
import { z } from 'zod'
import { revalidatePath } from 'next/cache'

const videoSchema = z.object({
  title: z.string().min(1).max(200),
  description: z.string().max(5000).optional(),
  tags: z.array(z.string()).max(20).optional(),
  keywords: z.array(z.string()).max(30).optional(),
  video_url: z.string().url(),
  thumbnail_url: z.string().url().optional(),
  duration: z.number().optional(),
})

export async function createVideo(data: z.infer<typeof videoSchema>) {
  const supabase = await createClient()
  const { data: { user }, error: authError } = await supabase.auth.getUser()

  if (authError || !user) return { error: 'Not authenticated' }

  const parsed = videoSchema.safeParse(data)
  if (!parsed.success) return { error: parsed.error.issues[0].message }

  const { data: video, error } = await supabase
    .from('videos')
    .insert({
      ...parsed.data,
      user_id: user.id,
      status: 'published',
    })
    .select('id')
    .single()

  if (error) return { error: error.message }

  revalidatePath('/')
  return { success: true, videoId: video.id }
}

export async function deleteVideo(videoId: string) {
  const supabase = await createClient()
  const { data: { user }, error: authError } = await supabase.auth.getUser()

  if (authError || !user) return { error: 'Not authenticated' }

  const { error } = await supabase
    .from('videos')
    .delete()
    .eq('id', videoId)
    .eq('user_id', user.id)

  if (error) return { error: error.message }

  revalidatePath('/')
  return { success: true }
}

export async function incrementViews(videoId: string) {
  const supabase = await createClient()
  await supabase.rpc('increment_views', { video_id: videoId })
}

export async function toggleLike(videoId: string) {
  const supabase = await createClient()
  const { data: { user }, error: authError } = await supabase.auth.getUser()

  if (authError || !user) return { error: 'Not authenticated' }

  const { data: existing } = await supabase
    .from('likes')
    .select('id')
    .eq('user_id', user.id)
    .eq('video_id', videoId)
    .single()

  if (existing) {
    await supabase.from('likes').delete().eq('id', existing.id)
    return { liked: false }
  } else {
    await supabase.from('likes').insert({ user_id: user.id, video_id: videoId })
    return { liked: true }
  }
}

export async function addComment(videoId: string, content: string, parentId?: string) {
  const supabase = await createClient()
  const { data: { user }, error: authError } = await supabase.auth.getUser()

  if (authError || !user) return { error: 'Not authenticated' }

  if (!content.trim() || content.length > 1000) {
    return { error: 'Invalid comment' }
  }

  const { data: comment, error } = await supabase
    .from('comments')
    .insert({
      video_id: videoId,
      user_id: user.id,
      content: content.trim(),
      parent_id: parentId || null,
    })
    .select('*, profiles(*)')
    .single()

  if (error) return { error: error.message }

  revalidatePath(`/watch/${videoId}`)
  return { success: true, comment }
}

export async function deleteComment(commentId: string) {
  const supabase = await createClient()
  const { data: { user }, error: authError } = await supabase.auth.getUser()

  if (authError || !user) return { error: 'Not authenticated' }

  const { error } = await supabase
    .from('comments')
    .delete()
    .eq('id', commentId)
    .eq('user_id', user.id)

  if (error) return { error: error.message }
  return { success: true }
}
