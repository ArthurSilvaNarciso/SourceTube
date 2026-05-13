import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { User, WatchHistory } from '@/types'

interface AuthState {
  user: User | null
  setUser: (user: User | null) => void
}

interface UIState {
  sidebarOpen: boolean
  setSidebarOpen: (open: boolean) => void
  toggleSidebar: () => void
  searchQuery: string
  setSearchQuery: (query: string) => void
}

interface WatchState {
  watchHistory: WatchHistory[]
  addToHistory: (item: WatchHistory) => void
  clearHistory: () => void
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  setUser: (user) => set({ user }),
}))

export const useUIStore = create<UIState>((set) => ({
  sidebarOpen: true,
  setSidebarOpen: (open) => set({ sidebarOpen: open }),
  toggleSidebar: () => set((state) => ({ sidebarOpen: !state.sidebarOpen })),
  searchQuery: '',
  setSearchQuery: (query) => set({ searchQuery: query }),
}))

export const useWatchStore = create<WatchState>()(
  persist(
    (set) => ({
      watchHistory: [],
      addToHistory: (item) =>
        set((state) => ({
          watchHistory: [
            item,
            ...state.watchHistory.filter((h) => h.video_id !== item.video_id),
          ].slice(0, 50),
        })),
      clearHistory: () => set({ watchHistory: [] }),
    }),
    { name: 'watch-history' }
  )
)
