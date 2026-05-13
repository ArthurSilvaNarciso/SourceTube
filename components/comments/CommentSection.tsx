'use client'

import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { MessageSquare, Loader2 } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { addComment } from '@/lib/actions/video.actions'
import { CommentItem } from './CommentItem'
import type { Comment } from '@/types'
import { getInitials } from '@/lib/utils'
import toast from 'react-hot-toast'
import Link from 'next/link'
import { useAuthStore } from '@/store'

interface CommentSectionProps {
  videoId: string
  userId?: string
}

export function CommentSection({ videoId, userId }: CommentSectionProps) {
  const { user } = useAuthStore()
  const [comments, setComments] = useState<Comment[]>([])
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [content, setContent] = useState('')
  const [focused, setFocused] = useState(false)
  const supabase = createClient()

  useEffect(() => {
    const fetchComments = async () => {
      const { data } = await supabase
        .from('comments')
        .select('*, profiles(*)')
        .eq('video_id', videoId)
        .is('parent_id', null)
        .order('created_at', { ascending: false })
        .limit(50)

      setComments((data as Comment[]) ?? [])
      setLoading(false)
    }

    fetchComments()

    // Real-time subscription
    const channel = supabase
      .channel(`comments:${videoId}`)
      .on('postgres_changes', {
        event: 'INSERT',
        schema: 'public',
        table: 'comments',
        filter: `video_id=eq.${videoId}`,
      }, async (payload) => {
        const { data: newComment } = await supabase
          .from('comments')
          .select('*, profiles(*)')
          .eq('id', payload.new.id)
          .single()

        if (newComment && !newComment.parent_id) {
          setComments((prev) => [newComment as Comment, ...prev])
        }
      })
      .subscribe()

    return () => { supabase.removeChannel(channel) }
  }, [videoId, supabase])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!content.trim() || !userId) return

    setSubmitting(true)
    const result = await addComment(videoId, content)

    if ('error' in result && result.error) {
      toast.error(result.error)
    } else {
      setContent('')
      setFocused(false)
    }
    setSubmitting(false)
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-2">
        <MessageSquare className="w-4 h-4 text-neutral-400" />
        <h3 className="font-semibold text-white">
          {loading ? '...' : comments.length} Comments
        </h3>
      </div>

      {/* Comment form */}
      {userId ? (
        <form onSubmit={handleSubmit} className="flex gap-3">
          <div className="w-9 h-9 rounded-full bg-neutral-800 flex-shrink-0 flex items-center justify-center text-xs font-semibold text-neutral-300">
            {user ? getInitials(user.display_name || user.username) : '?'}
          </div>
          <div className="flex-1">
            <input
              type="text"
              value={content}
              onChange={(e) => setContent(e.target.value)}
              onFocus={() => setFocused(true)}
              placeholder="Add a comment..."
              className="w-full bg-transparent border-b border-white/10 focus:border-white/30 py-2 text-sm text-white placeholder-neutral-600 focus:outline-none transition-colors"
            />
            <AnimatePresence>
              {focused && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="flex justify-end gap-2 mt-2"
                >
                  <button
                    type="button"
                    onClick={() => { setFocused(false); setContent('') }}
                    className="px-3 py-1.5 rounded-lg text-xs text-neutral-400 hover:text-white hover:bg-white/5 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={!content.trim() || submitting}
                    className="px-3 py-1.5 rounded-lg text-xs bg-white text-black font-medium hover:bg-neutral-200 transition-colors disabled:opacity-40 flex items-center gap-1.5"
                  >
                    {submitting && <Loader2 className="w-3 h-3 animate-spin" />}
                    Comment
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </form>
      ) : (
        <div className="flex items-center gap-3 p-4 rounded-xl bg-white/[0.03] border border-white/[0.06]">
          <MessageSquare className="w-4 h-4 text-neutral-500" />
          <p className="text-sm text-neutral-400">
            <Link href="/login" className="text-white hover:underline">Sign in</Link>
            {' '}to leave a comment
          </p>
        </div>
      )}

      {/* Comments list */}
      {loading ? (
        <div className="space-y-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="flex gap-3">
              <div className="skeleton w-9 h-9 rounded-full flex-shrink-0" />
              <div className="flex-1 space-y-2">
                <div className="skeleton h-3 w-32 rounded" />
                <div className="skeleton h-3 w-full rounded" />
                <div className="skeleton h-3 w-4/5 rounded" />
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="space-y-5">
          <AnimatePresence initial={false}>
            {comments.map((comment) => (
              <CommentItem
                key={comment.id}
                comment={comment}
                videoId={videoId}
                userId={userId}
              />
            ))}
          </AnimatePresence>
        </div>
      )}
    </div>
  )
}
