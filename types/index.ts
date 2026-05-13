export interface User {
  id: string
  email: string
  username: string
  display_name: string | null
  avatar_url: string | null
  bio: string | null
  created_at: string
  subscriber_count: number
  video_count: number
}

export interface Video {
  id: string
  user_id: string
  title: string
  description: string | null
  video_url: string
  thumbnail_url: string | null
  duration: number | null
  views: number
  likes_count: number
  comments_count: number
  tags: string[]
  keywords: string[]
  status: 'processing' | 'published' | 'draft' | 'removed'
  created_at: string
  updated_at: string
  profiles?: User
}

export interface Comment {
  id: string
  video_id: string
  user_id: string
  parent_id: string | null
  content: string
  likes_count: number
  created_at: string
  updated_at: string
  profiles?: User
  replies?: Comment[]
}

export interface Like {
  id: string
  user_id: string
  video_id: string | null
  comment_id: string | null
  created_at: string
}

export interface WatchHistory {
  id: string
  user_id: string
  video_id: string
  watched_at: string
  progress: number
  videos?: Video
}

export interface Subscription {
  id: string
  subscriber_id: string
  channel_id: string
  created_at: string
}

export interface Notification {
  id: string
  user_id: string
  type: 'like' | 'comment' | 'subscribe' | 'upload'
  data: Record<string, unknown>
  read: boolean
  created_at: string
}

export interface Tag {
  id: string
  name: string
  slug: string
  video_count: number
}

export interface SearchResult {
  videos: Video[]
  users: User[]
  tags: Tag[]
  total: number
}

export interface UploadProgress {
  loaded: number
  total: number
  percentage: number
}

export interface VideoFormData {
  title: string
  description: string
  tags: string[]
  keywords: string[]
}

export type VideoStatus = 'processing' | 'published' | 'draft' | 'removed'

export type SortOrder = 'newest' | 'oldest' | 'popular' | 'trending'

export interface PaginatedResponse<T> {
  data: T[]
  count: number
  page: number
  limit: number
  hasMore: boolean
}
