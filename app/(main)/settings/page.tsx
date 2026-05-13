'use client'

import { useState, useEffect, useRef } from 'react'
import { motion } from 'framer-motion'
import { User, Camera, Save, Loader2, CheckCircle } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { useAuthStore } from '@/store'
import { getInitials, isValidImageType } from '@/lib/utils'
import toast from 'react-hot-toast'

export default function SettingsPage() {
  const { user, setUser } = useAuthStore()
  const [form, setForm] = useState({ display_name: '', bio: '', username: '' })
  const [loading, setLoading] = useState(false)
  const [saved, setSaved] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const supabase = createClient()

  useEffect(() => {
    if (user) {
      setForm({
        display_name: user.display_name ?? '',
        bio: user.bio ?? '',
        username: user.username ?? '',
      })
    }
  }, [user])

  const handleAvatarChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file || !user) return
    if (!isValidImageType(file)) { toast.error('Invalid image type'); return }

    const path = `${user.id}/avatar.${file.name.split('.').pop()}`
    const { data, error } = await supabase.storage.from('avatars').upload(path, file, { upsert: true })
    if (error) { toast.error(error.message); return }

    const { data: { publicUrl } } = supabase.storage.from('avatars').getPublicUrl(data.path)
    await supabase.from('profiles').update({ avatar_url: publicUrl }).eq('id', user.id)
    setUser({ ...user, avatar_url: publicUrl })
    toast.success('Avatar updated!')
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!user) return
    setLoading(true)

    const { error } = await supabase
      .from('profiles')
      .update({ display_name: form.display_name, bio: form.bio })
      .eq('id', user.id)

    setLoading(false)
    if (error) { toast.error(error.message); return }

    setUser({ ...user, display_name: form.display_name, bio: form.bio })
    setSaved(true)
    setTimeout(() => setSaved(false), 3000)
    toast.success('Profile updated!')
  }

  if (!user) return null

  return (
    <div className="max-w-2xl mx-auto space-y-8">
      <div>
        <h1 className="text-2xl font-semibold text-white">Settings</h1>
        <p className="text-neutral-500 text-sm mt-1">Manage your account and channel</p>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white/[0.03] rounded-2xl border border-white/[0.06] p-6"
      >
        <h2 className="text-base font-semibold text-white mb-6">Profile</h2>

        {/* Avatar */}
        <div className="flex items-center gap-4 mb-6">
          <div className="relative">
            <div className="w-20 h-20 rounded-2xl bg-neutral-800 overflow-hidden">
              {user.avatar_url ? (
                <img src={user.avatar_url} alt={user.username} className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-xl font-bold text-neutral-300">
                  {getInitials(user.display_name || user.username)}
                </div>
              )}
            </div>
            <button
              onClick={() => fileInputRef.current?.click()}
              className="absolute -bottom-1 -right-1 w-7 h-7 rounded-lg bg-white flex items-center justify-center hover:bg-neutral-200 transition-colors"
            >
              <Camera className="w-3.5 h-3.5 text-black" />
            </button>
            <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={handleAvatarChange} />
          </div>
          <div>
            <p className="text-sm font-medium text-white">{user.display_name || user.username}</p>
            <p className="text-xs text-neutral-500 mt-0.5">@{user.username}</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="text-sm font-medium text-neutral-300 mb-1.5 block">Username</label>
            <input
              type="text"
              value={form.username}
              disabled
              className="w-full bg-white/[0.02] border border-white/[0.06] rounded-xl px-4 py-3 text-sm text-neutral-500 cursor-not-allowed"
            />
            <p className="text-xs text-neutral-600 mt-1">Username cannot be changed</p>
          </div>

          <div>
            <label className="text-sm font-medium text-neutral-300 mb-1.5 block">Display name</label>
            <input
              type="text"
              value={form.display_name}
              onChange={(e) => setForm((p) => ({ ...p, display_name: e.target.value }))}
              placeholder="Your display name"
              maxLength={60}
              className="w-full bg-white/[0.04] border border-white/[0.08] rounded-xl px-4 py-3 text-sm text-white placeholder-neutral-600 focus:outline-none focus:border-white/20 transition-all"
            />
          </div>

          <div>
            <label className="text-sm font-medium text-neutral-300 mb-1.5 block">Bio</label>
            <textarea
              value={form.bio}
              onChange={(e) => setForm((p) => ({ ...p, bio: e.target.value }))}
              placeholder="Tell people about yourself..."
              rows={3}
              maxLength={300}
              className="w-full bg-white/[0.04] border border-white/[0.08] rounded-xl px-4 py-3 text-sm text-white placeholder-neutral-600 focus:outline-none focus:border-white/20 transition-all resize-none"
            />
            <p className="text-xs text-neutral-600 mt-1 text-right">{form.bio.length}/300</p>
          </div>

          <div className="flex justify-end pt-2">
            <button
              type="submit"
              disabled={loading}
              className="flex items-center gap-2 px-5 py-2.5 bg-white text-black text-sm font-medium rounded-xl hover:bg-neutral-200 transition-colors disabled:opacity-50"
            >
              {loading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : saved ? (
                <CheckCircle className="w-4 h-4" />
              ) : (
                <Save className="w-4 h-4" />
              )}
              {saved ? 'Saved!' : 'Save changes'}
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  )
}
