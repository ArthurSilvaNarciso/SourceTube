'use client'

import { useState } from 'react'
import Link from 'next/link'
import { motion, AnimatePresence } from 'framer-motion'
import { ThumbsUp, Reply, Trash2, ChevronDown, Loader2 } from 'lucide-react'
import { type Comment } from '@/types'
import { formatRelativeTime, getInitials } from '@/lib/utils'
import { addComment, deleteComment } from '@/lib/actions/video.actions'
import { createClient } from '@/lib/supabase/client'
import toast from 'react-hot-toast'

interface CommentItemProps {
  comment: Comment
  videoId: string
  userId?: string
  isReply?: boolean
}

export function CommentItem({ comment, videoId, userId, isReply = false }: CommentItemProps) {
  const [showReply, setShowReply] = useState(false)
  const [replyContent, setReplyContent] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [showReplies, setShowReplies] = useState(false)
  const [replies, setReplies] = useState<Comment[]>([])
  const [loadingReplies, setLoadingReplies] = useState(false)
  const [deleted, setDeleted] = useState(false)
  const author = comment.profiles

  const loadReplies = async () => {
    if (loadingReplies || showReplies) {
      setShowReplies(!showReplies)
      return
    }
    setLoadingReplies(true)
    const supabase = createClient()
    const { data } = await supabase
      .from('comments')
      .select('*, profiles(*)')
      .eq('parent_id', comment.id)
      .order('created_at', { ascending: true })

    setReplies((data as Comment[]) ?? [])
    setLoadingReplies(false)
    setShowReplies(true)
  }

  const handleReply = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!replyContent.trim() || !userId) return
    setSubmitting(true)

    const result = await addComment(videoId, replyContent, comment.id)

    if ('error' in result && result.error) {
      toast.error(result.error)
    } else {
      setReplyContent('')
      setShowReply(false)
      if (result.comment) {
        setReplies((prev) => [...prev, result.comment as Comment])
        setShowReplies(true)
      }
    }
    setSubmitting(false)
  }

  const handleDelete = async () => {
    const result = await deleteComment(comment.id)
    if ('error' in result && result.error) {
      toast.error(result.error)
    } else {
      setDeleted(true)
    }
  }

  if (deleted) return null

  return (
    <motion.div
      initial={{ opacity: 0, y: 5 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -5 }}
      className={`flex gap-3 ${isReply ? 'ml-12' : ''}`}
    >
      <Link href={`/channel/${author?.username}`} className="flex-shrink-0">
        <div className="w-8 h-8 rounded-full bg-neutral-800 overflow-hidden">
          {author?.avatar_url ? (
            <img src={author.avatar_url} alt={author.username} className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-xs font-semibold text-neutral-400">
              {getInitials(author?.display_name || author?.username || '?')}
            </div>
          )}
        </div>
      </Link>

      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-1">
          <Link href={`/channel/${author?.username}`} className="text-xs font-semibold text-white hover:text-neutral-200">
            {author?.display_name || author?.username}
          </Link>
          <span className="text-xs text-neutral-600">{formatRelativeTime(comment.created_at)}</span>
        </div>

        <p className="text-sm text-neutral-300 leading-relaxed break-words">{comment.content}</p>

        <div className="flex items-center gap-3 mt-2">
          {!isReply && userId && (
            <button
              onClick={() => setShowReply(!showReply)}
              className="flex items-center gap-1 text-xs text-neutral-500 hover:text-white transition-colors"
            >
              <Reply className="w-3 h-3" />
              Reply
            </button>
          )}

          {userId === comment.user_id && (
            <button
              onClick={handleDelete}
              className="flex items-center gap-1 text-xs text-neutral-600 hover:text-red-400 transition-colors"
            >
              <Trash2 className="w-3 h-3" />
            </button>
          )}
        </div>

        {/* Reply form */}
        <AnimatePresence>
          {showReply && (
            <motion.form
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              onSubmit={handleReply}
              className="mt-3 flex gap-2"
            >
              <input
                type="text"
                value={replyContent}
                onChange={(e) => setReplyContent(e.target.value)}
                placeholder="Reply..."
                autoFocus
                className="flex-1 bg-transparent border-b border-white/10 focus:border-white/30 py-1.5 text-xs text-white placeholder-neutral-600 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowReply(false)}
                className="text-xs text-neutral-500 hover:text-white px-2 transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={!replyContent.trim() || submitting}
                className="text-xs bg-white/10 text-white px-3 py-1 rounded-lg hover:bg-white/20 transition-colors disabled:opacity-40 flex items-center gap-1"
              >
                {submitting && <Loader2 className="w-3 h-3 animate-spin" />}
                Reply
              </button>
            </motion.form>
          )}
        </AnimatePresence>

        {/* Show replies toggle */}
        {!isReply && (
          <button
            onClick={loadReplies}
            className="flex items-center gap-1.5 mt-2 text-xs text-blue-400 hover:text-blue-300 transition-colors"
          >
            {loadingReplies ? (
              <Loader2 className="w-3 h-3 animate-spin" />
            ) : (
              <ChevronDown className={`w-3 h-3 transition-transform ${showReplies ? 'rotate-180' : ''}`} />
            )}
            {showReplies ? 'Hide replies' : replies.length > 0 ? `${replies.length} replies` : 'View replies'}
          </button>
        )}

        <AnimatePresence>
          {showReplies && replies.length > 0 && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="mt-3 space-y-4"
            >
              {replies.map((reply) => (
                <CommentItem key={reply.id} comment={reply} videoId={videoId} userId={userId} isReply />
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  )
}
