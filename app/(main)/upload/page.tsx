'use client'

import { useState, useRef, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Upload, X, CheckCircle, Loader2, Image as ImageIcon,
  Video, AlertCircle, Plus, Trash2
} from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { createVideo } from '@/lib/actions/video.actions'
import { formatFileSize, isValidVideoType, isValidImageType, parseTagsInput, getVideoThumbnailFromFile } from '@/lib/utils'
import toast from 'react-hot-toast'
import type { UploadProgress } from '@/types'
import { useAuthStore } from '@/store'

type UploadStep = 'select' | 'details' | 'uploading' | 'done'

export default function UploadPage() {
  const router = useRouter()
  const { user } = useAuthStore()
  const videoInputRef = useRef<HTMLInputElement>(null)
  const thumbInputRef = useRef<HTMLInputElement>(null)

  const [step, setStep] = useState<UploadStep>('select')
  const [videoFile, setVideoFile] = useState<File | null>(null)
  const [thumbFile, setThumbFile] = useState<File | null>(null)
  const [thumbPreview, setThumbPreview] = useState<string | null>(null)
  const [videoPreview, setVideoPreview] = useState<string | null>(null)
  const [dragOver, setDragOver] = useState(false)
  const [progress, setProgress] = useState<UploadProgress>({ loaded: 0, total: 0, percentage: 0 })
  const [form, setForm] = useState({ title: '', description: '', tags: '', keywords: '' })
  const [uploading, setUploading] = useState(false)
  const supabase = createClient()

  const handleVideoSelect = useCallback(async (file: File) => {
    if (!isValidVideoType(file)) {
      toast.error('Please select a valid video file (MP4, WebM, etc.)')
      return
    }
    if (file.size > 2 * 1024 * 1024 * 1024) {
      toast.error('Video must be under 2GB')
      return
    }
    setVideoFile(file)
    setVideoPreview(URL.createObjectURL(file))

    // Auto-generate thumbnail
    try {
      const thumb = await getVideoThumbnailFromFile(file)
      setThumbPreview(thumb)
    } catch {}

    setStep('details')
  }, [])

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setDragOver(false)
    const file = e.dataTransfer.files[0]
    if (file) handleVideoSelect(file)
  }, [handleVideoSelect])

  const handleThumbSelect = (file: File) => {
    if (!isValidImageType(file)) {
      toast.error('Please select a valid image (JPG, PNG, WebP)')
      return
    }
    setThumbFile(file)
    setThumbPreview(URL.createObjectURL(file))
  }

  const uploadFile = async (file: File, bucket: string, path: string): Promise<string> => {
    const { data, error } = await supabase.storage
      .from(bucket)
      .upload(path, file, {
        cacheControl: '3600',
        upsert: false,
      })

    if (error) throw error

    const { data: { publicUrl } } = supabase.storage.from(bucket).getPublicUrl(data.path)
    return publicUrl
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!videoFile || !user) return
    if (!form.title.trim()) {
      toast.error('Please add a title')
      return
    }

    setUploading(true)
    setStep('uploading')

    try {
      const timestamp = Date.now()
      const videoPath = `${user.id}/${timestamp}-${videoFile.name}`
      const thumbPath = `${user.id}/${timestamp}-thumb.jpg`

      // Upload video
      setProgress({ loaded: 0, total: videoFile.size, percentage: 0 })
      const videoUrl = await uploadFile(videoFile, 'videos', videoPath)
      setProgress({ loaded: videoFile.size, total: videoFile.size, percentage: 50 })

      // Upload thumbnail
      let thumbnailUrl: string | undefined
      if (thumbFile) {
        thumbnailUrl = await uploadFile(thumbFile, 'thumbnails', thumbPath)
      } else if (thumbPreview && thumbPreview.startsWith('data:')) {
        // Upload auto-generated thumbnail
        const blob = await fetch(thumbPreview).then((r) => r.blob())
        const thumbFileAuto = new File([blob], 'thumbnail.jpg', { type: 'image/jpeg' })
        thumbnailUrl = await uploadFile(thumbFileAuto, 'thumbnails', thumbPath)
      }

      setProgress({ loaded: videoFile.size, total: videoFile.size, percentage: 80 })

      // Get video duration from videoPreview
      let duration: number | undefined
      if (videoPreview) {
        try {
          duration = await new Promise((resolve) => {
            const v = document.createElement('video')
            v.src = videoPreview
            v.onloadedmetadata = () => resolve(Math.floor(v.duration))
            v.onerror = () => resolve(undefined)
            v.load()
          })
        } catch {}
      }

      const result = await createVideo({
        title: form.title.trim(),
        description: form.description.trim() || undefined,
        tags: parseTagsInput(form.tags),
        keywords: parseTagsInput(form.keywords),
        video_url: videoUrl,
        thumbnail_url: thumbnailUrl,
        duration,
      })

      setProgress({ loaded: videoFile.size, total: videoFile.size, percentage: 100 })

      if ('error' in result && result.error) {
        throw new Error(result.error)
      }

      setStep('done')
      toast.success('Video uploaded successfully!')

      setTimeout(() => {
        router.push(`/watch/${result.videoId}`)
      }, 2000)
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Upload failed')
      setStep('details')
      setUploading(false)
    }
  }

  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-8">
        <h1 className="text-2xl font-semibold text-white">Upload video</h1>
        <p className="text-neutral-500 text-sm mt-1">Share your content with the SourceTube community</p>
      </div>

      <AnimatePresence mode="wait">
        {/* Step 1: Select video */}
        {step === 'select' && (
          <motion.div
            key="select"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
          >
            <div
              onDragOver={(e) => { e.preventDefault(); setDragOver(true) }}
              onDragLeave={() => setDragOver(false)}
              onDrop={handleDrop}
              onClick={() => videoInputRef.current?.click()}
              className={`
                relative border-2 border-dashed rounded-2xl p-16 text-center cursor-pointer transition-all
                ${dragOver ? 'border-white/40 bg-white/[0.06]' : 'border-white/10 hover:border-white/20 hover:bg-white/[0.03]'}
              `}
            >
              <input
                ref={videoInputRef}
                type="file"
                accept="video/mp4,video/webm,video/ogg,video/quicktime"
                className="hidden"
                onChange={(e) => { const f = e.target.files?.[0]; if (f) handleVideoSelect(f) }}
              />

              <div className="w-16 h-16 rounded-2xl bg-white/5 flex items-center justify-center mx-auto mb-4">
                <Video className="w-8 h-8 text-neutral-400" />
              </div>

              <h3 className="text-lg font-semibold text-white mb-2">
                {dragOver ? 'Drop your video here' : 'Select a video to upload'}
              </h3>
              <p className="text-sm text-neutral-500 mb-4">
                Drag and drop or click to browse
              </p>
              <p className="text-xs text-neutral-600">
                MP4, WebM, MOV supported · Max 2GB
              </p>

              <div className="mt-8">
                <span className="px-6 py-2.5 bg-white text-black text-sm font-medium rounded-xl hover:bg-neutral-200 transition-colors inline-block">
                  Choose file
                </span>
              </div>
            </div>
          </motion.div>
        )}

        {/* Step 2: Details */}
        {step === 'details' && (
          <motion.div
            key="details"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
          >
            <form onSubmit={handleSubmit}>
              <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
                {/* Form */}
                <div className="lg:col-span-3 space-y-5">
                  <div>
                    <label className="text-sm font-medium text-neutral-300 mb-2 block">
                      Title <span className="text-red-400">*</span>
                    </label>
                    <input
                      type="text"
                      value={form.title}
                      onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
                      placeholder="Give your video a great title..."
                      maxLength={200}
                      required
                      className="w-full bg-white/[0.04] border border-white/[0.08] rounded-xl px-4 py-3 text-sm text-white placeholder-neutral-600 focus:outline-none focus:border-white/20 transition-all"
                    />
                    <p className="text-xs text-neutral-600 mt-1 text-right">{form.title.length}/200</p>
                  </div>

                  <div>
                    <label className="text-sm font-medium text-neutral-300 mb-2 block">Description</label>
                    <textarea
                      value={form.description}
                      onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
                      placeholder="Tell viewers about your video..."
                      rows={5}
                      maxLength={5000}
                      className="w-full bg-white/[0.04] border border-white/[0.08] rounded-xl px-4 py-3 text-sm text-white placeholder-neutral-600 focus:outline-none focus:border-white/20 transition-all resize-none"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="text-sm font-medium text-neutral-300 mb-2 block">Tags</label>
                      <input
                        type="text"
                        value={form.tags}
                        onChange={(e) => setForm((p) => ({ ...p, tags: e.target.value }))}
                        placeholder="tech, tutorial, coding..."
                        className="w-full bg-white/[0.04] border border-white/[0.08] rounded-xl px-4 py-3 text-sm text-white placeholder-neutral-600 focus:outline-none focus:border-white/20 transition-all"
                      />
                      <p className="text-xs text-neutral-600 mt-1">Comma-separated</p>
                    </div>
                    <div>
                      <label className="text-sm font-medium text-neutral-300 mb-2 block">Keywords</label>
                      <input
                        type="text"
                        value={form.keywords}
                        onChange={(e) => setForm((p) => ({ ...p, keywords: e.target.value }))}
                        placeholder="search, terms, here..."
                        className="w-full bg-white/[0.04] border border-white/[0.08] rounded-xl px-4 py-3 text-sm text-white placeholder-neutral-600 focus:outline-none focus:border-white/20 transition-all"
                      />
                      <p className="text-xs text-neutral-600 mt-1">Comma-separated</p>
                    </div>
                  </div>
                </div>

                {/* Preview & thumbnail */}
                <div className="lg:col-span-2 space-y-4">
                  {/* Video preview */}
                  {videoFile && (
                    <div className="p-4 bg-white/[0.03] rounded-xl border border-white/[0.06]">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg bg-white/5 flex items-center justify-center flex-shrink-0">
                          <Video className="w-5 h-5 text-neutral-400" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-white truncate">{videoFile.name}</p>
                          <p className="text-xs text-neutral-500">{formatFileSize(videoFile.size)}</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => { setVideoFile(null); setStep('select') }}
                          className="text-neutral-500 hover:text-white transition-colors"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Thumbnail */}
                  <div>
                    <label className="text-sm font-medium text-neutral-300 mb-2 block">Thumbnail</label>
                    <div className="relative aspect-video rounded-xl overflow-hidden bg-neutral-900 cursor-pointer group"
                      onClick={() => thumbInputRef.current?.click()}>
                      <input
                        ref={thumbInputRef}
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        className="hidden"
                        onChange={(e) => { const f = e.target.files?.[0]; if (f) handleThumbSelect(f) }}
                      />
                      {thumbPreview ? (
                        <>
                          <img src={thumbPreview} alt="Thumbnail" className="w-full h-full object-cover" />
                          <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                            <span className="text-sm text-white font-medium">Change thumbnail</span>
                          </div>
                        </>
                      ) : (
                        <div className="w-full h-full flex flex-col items-center justify-center gap-2">
                          <ImageIcon className="w-8 h-8 text-neutral-600" />
                          <p className="text-xs text-neutral-500">Upload thumbnail</p>
                        </div>
                      )}
                    </div>
                    <p className="text-xs text-neutral-600 mt-1">
                      {thumbPreview ? 'Auto-generated from video. Click to change.' : 'JPG, PNG or WebP'}
                    </p>
                  </div>
                </div>
              </div>

              <div className="flex justify-end gap-3 mt-8 pt-6 border-t border-white/[0.06]">
                <button
                  type="button"
                  onClick={() => setStep('select')}
                  className="px-5 py-2.5 rounded-xl text-sm font-medium text-neutral-400 hover:text-white hover:bg-white/5 transition-colors"
                >
                  Back
                </button>
                <button
                  type="submit"
                  disabled={!form.title.trim()}
                  className="px-6 py-2.5 bg-white text-black rounded-xl text-sm font-medium hover:bg-neutral-200 transition-colors disabled:opacity-40 flex items-center gap-2"
                >
                  <Upload className="w-4 h-4" />
                  Publish video
                </button>
              </div>
            </form>
          </motion.div>
        )}

        {/* Step 3: Uploading */}
        {step === 'uploading' && (
          <motion.div
            key="uploading"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex flex-col items-center justify-center py-24"
          >
            <div className="w-20 h-20 rounded-2xl bg-white/5 flex items-center justify-center mb-6">
              <Loader2 className="w-10 h-10 text-white animate-spin" />
            </div>
            <h3 className="text-xl font-semibold text-white mb-2">Uploading your video</h3>
            <p className="text-sm text-neutral-500 mb-8">This may take a moment depending on your file size</p>

            <div className="w-full max-w-xs">
              <div className="flex justify-between text-xs text-neutral-500 mb-2">
                <span>Progress</span>
                <span>{progress.percentage}%</span>
              </div>
              <div className="h-1.5 bg-white/10 rounded-full overflow-hidden">
                <motion.div
                  className="h-full bg-white rounded-full"
                  animate={{ width: `${progress.percentage}%` }}
                  transition={{ duration: 0.3 }}
                />
              </div>
            </div>
          </motion.div>
        )}

        {/* Step 4: Done */}
        {step === 'done' && (
          <motion.div
            key="done"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="flex flex-col items-center justify-center py-24"
          >
            <div className="w-20 h-20 rounded-2xl bg-green-500/10 border border-green-500/20 flex items-center justify-center mb-6">
              <CheckCircle className="w-10 h-10 text-green-400" />
            </div>
            <h3 className="text-xl font-semibold text-white mb-2">Video published!</h3>
            <p className="text-sm text-neutral-500">Redirecting to your video...</p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
