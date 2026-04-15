'use client'

import { useEffect, useState, useRef } from 'react'
import { useAuth } from '@/lib/auth/auth-context'
import { createSupabaseClient } from '@/lib/supabase/client'
import {
  Plus,
  X,
  Loader2,
  CheckCircle2,
  Clock,
  AlertCircle,
  FileText,
  Calendar,
  Send,
} from 'lucide-react'

type PostStatus = 'draft' | 'scheduled' | 'publishing' | 'published' | 'failed'

interface Post {
  id: string
  content: string
  platforms: string[]
  status: PostStatus
  scheduled_at: string | null
  published_at: string | null
  created_at: string
  media_urls: string[] | null
}

const PLATFORMS = [
  { id: 'linkedin', label: 'LinkedIn', color: 'bg-blue-600 text-white' },
  { id: 'instagram', label: 'Instagram', color: 'bg-pink-500 text-white' },
  { id: 'facebook', label: 'Facebook', color: 'bg-blue-700 text-white' },
]

const POST_STATUS_CONFIG: Record<PostStatus, { label: string; class: string; icon: React.ElementType }> = {
  draft: { label: 'Draft', class: 'text-gray-600 bg-gray-100', icon: FileText },
  scheduled: { label: 'Scheduled', class: 'text-amber-700 bg-amber-50', icon: Clock },
  publishing: { label: 'Publishing…', class: 'text-indigo-600 bg-indigo-50', icon: Loader2 },
  published: { label: 'Published', class: 'text-green-700 bg-green-50', icon: CheckCircle2 },
  failed: { label: 'Failed', class: 'text-red-700 bg-red-50', icon: AlertCircle },
}

function PostStatusBadge({ status }: { status: PostStatus }) {
  const config = POST_STATUS_CONFIG[status] ?? POST_STATUS_CONFIG.draft
  const Icon = config.icon as React.ComponentType<{ className?: string }>
  return (
    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${config.class}`}>
      <Icon className={`w-3 h-3 ${status === 'publishing' ? 'animate-spin' : ''}`} />
      {config.label}
    </span>
  )
}

function PlatformBadge({ platform }: { platform: string }) {
  const p = PLATFORMS.find(x => x.id === platform)
  return (
    <span className={`inline-flex px-2 py-0.5 rounded text-[10px] font-semibold ${p?.color ?? 'bg-gray-200 text-gray-600'}`}>
      {p?.label ?? platform}
    </span>
  )
}

interface ComposerProps {
  onClose: () => void
  onCreated: () => void
  userId: string
}

function PostComposer({ onClose, onCreated, userId }: ComposerProps) {
  const [content, setContent] = useState('')
  const [selectedPlatforms, setSelectedPlatforms] = useState<string[]>([])
  const [scheduleAt, setScheduleAt] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const charCount = content.length
  const MAX_CHARS = 3000

  function togglePlatform(id: string) {
    setSelectedPlatforms(prev =>
      prev.includes(id) ? prev.filter(p => p !== id) : [...prev, id]
    )
  }

  async function handleSubmit(asDraft = false) {
    if (!content.trim()) {
      setError('Content cannot be empty')
      return
    }
    if (selectedPlatforms.length === 0) {
      setError('Select at least one platform')
      return
    }

    setSubmitting(true)
    setError(null)

    const supabase = createSupabaseClient()
    const { error: dbError } = await supabase.from('posts').insert({
      user_id: userId,
      content: content.trim(),
      platforms: selectedPlatforms,
      status: asDraft ? 'draft' : scheduleAt ? 'scheduled' : 'draft',
      scheduled_at: scheduleAt ? new Date(scheduleAt).toISOString() : null,
    })

    setSubmitting(false)

    if (dbError) {
      setError(dbError.message)
      return
    }

    onCreated()
    onClose()
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <h2 className="text-base font-semibold text-gray-900">Compose Post</h2>
          <button onClick={onClose} className="p-1 rounded hover:bg-gray-100">
            <X className="w-4 h-4 text-gray-500" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          {/* Content */}
          <div>
            <label className="text-xs font-medium text-gray-700 block mb-1.5">Content</label>
            <textarea
              value={content}
              onChange={e => setContent(e.target.value)}
              maxLength={MAX_CHARS}
              rows={5}
              placeholder="What would you like to share?"
              className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
            <p className={`text-right text-xs mt-1 ${charCount > MAX_CHARS * 0.9 ? 'text-amber-500' : 'text-gray-400'}`}>
              {charCount}/{MAX_CHARS}
            </p>
          </div>

          {/* Platforms */}
          <div>
            <label className="text-xs font-medium text-gray-700 block mb-2">Platforms</label>
            <div className="flex gap-2 flex-wrap">
              {PLATFORMS.map(p => (
                <button
                  key={p.id}
                  onClick={() => togglePlatform(p.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-all ${
                    selectedPlatforms.includes(p.id)
                      ? 'border-indigo-500 bg-indigo-50 text-indigo-700'
                      : 'border-gray-200 text-gray-600 hover:bg-gray-50'
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>

          {/* Schedule */}
          <div>
            <label className="text-xs font-medium text-gray-700 block mb-1.5">
              <Calendar className="w-3.5 h-3.5 inline mr-1" />
              Schedule (optional)
            </label>
            <input
              type="datetime-local"
              value={scheduleAt}
              onChange={e => setScheduleAt(e.target.value)}
              min={new Date().toISOString().slice(0, 16)}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          {error && (
            <p className="text-xs text-red-600 bg-red-50 border border-red-100 rounded-lg px-3 py-2">
              {error}
            </p>
          )}
        </div>

        <div className="flex items-center justify-end gap-2 px-6 py-4 border-t border-gray-100">
          <button
            onClick={() => handleSubmit(true)}
            disabled={submitting}
            className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-200 rounded-lg hover:bg-gray-50 disabled:opacity-50"
          >
            Save Draft
          </button>
          <button
            onClick={() => handleSubmit(false)}
            disabled={submitting}
            className="flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 disabled:opacity-50"
          >
            {submitting ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Send className="w-3.5 h-3.5" />
            )}
            {scheduleAt ? 'Schedule' : 'Publish'}
          </button>
        </div>
      </div>
    </div>
  )
}

export default function PostsPage() {
  const { user } = useAuth()
  const [posts, setPosts] = useState<Post[]>([])
  const [loading, setLoading] = useState(true)
  const [showComposer, setShowComposer] = useState(false)
  const [statusFilter, setStatusFilter] = useState('all')

  async function fetchPosts() {
    if (!user) return
    const supabase = createSupabaseClient()
    const { data } = await supabase
      .from('posts')
      .select('*')
      .order('created_at', { ascending: false })
    setPosts((data as Post[]) ?? [])
    setLoading(false)
  }

  useEffect(() => {
    fetchPosts()
  }, [user])

  const filteredPosts = statusFilter === 'all'
    ? posts
    : posts.filter(p => p.status === statusFilter)

  const filterOptions = [
    { value: 'all', label: 'All' },
    { value: 'published', label: 'Published' },
    { value: 'scheduled', label: 'Scheduled' },
    { value: 'draft', label: 'Drafts' },
    { value: 'failed', label: 'Failed' },
  ]

  return (
    <div className="p-6 max-w-4xl mx-auto space-y-6">
      {showComposer && user && (
        <PostComposer
          onClose={() => setShowComposer(false)}
          onCreated={fetchPosts}
          userId={user.id}
        />
      )}

      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Posts</h1>
          <p className="text-sm text-gray-500 mt-1">Compose and publish to all platforms</p>
        </div>
        <button
          onClick={() => setShowComposer(true)}
          className="flex items-center gap-1.5 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium rounded-lg transition-colors"
        >
          <Plus className="w-4 h-4" />
          New Post
        </button>
      </div>

      {/* Filters */}
      <div className="flex gap-2 flex-wrap">
        {filterOptions.map(f => (
          <button
            key={f.value}
            onClick={() => setStatusFilter(f.value)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
              statusFilter === f.value
                ? 'bg-indigo-600 text-white'
                : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50'
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {/* Posts list */}
      {loading ? (
        <div className="flex justify-center py-16">
          <Loader2 className="w-6 h-6 animate-spin text-gray-400" />
        </div>
      ) : filteredPosts.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-24 bg-white border border-gray-200 rounded-xl text-center">
          <FileText className="w-10 h-10 text-gray-300 mb-3" />
          <p className="text-gray-500 font-medium">No posts yet</p>
          <p className="text-sm text-gray-400 mt-1">Click "New Post" to compose your first post</p>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredPosts.map(post => (
            <div key={post.id} className="bg-white border border-gray-200 rounded-xl p-4">
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-gray-800 whitespace-pre-wrap line-clamp-3">{post.content}</p>
                  <div className="flex items-center gap-2 mt-2 flex-wrap">
                    {post.platforms.map(p => (
                      <PlatformBadge key={p} platform={p} />
                    ))}
                    {post.scheduled_at && post.status === 'scheduled' && (
                      <span className="text-xs text-gray-400">
                        <Clock className="w-3 h-3 inline mr-0.5" />
                        {new Date(post.scheduled_at).toLocaleDateString('en-US', {
                          month: 'short',
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </span>
                    )}
                    {post.published_at && (
                      <span className="text-xs text-gray-400">
                        Published {new Date(post.published_at).toLocaleDateString('en-US', {
                          month: 'short',
                          day: 'numeric',
                        })}
                      </span>
                    )}
                  </div>
                </div>
                <div className="shrink-0 flex flex-col items-end gap-2">
                  <PostStatusBadge status={post.status} />
                  <span className="text-[10px] text-gray-400">
                    {new Date(post.created_at).toLocaleDateString()}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
