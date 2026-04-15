'use client'

import { useEffect, useState } from 'react'
import { useAuth } from '@/lib/auth/auth-context'
import { createSupabaseClient } from '@/lib/supabase/client'
import {
  ListTodo,
  FileText,
  Megaphone,
  Plug,
  CheckCircle2,
  Clock,
  AlertCircle,
  Loader2,
  MessageSquare,
  TrendingUp,
} from 'lucide-react'
import Link from 'next/link'

interface Stats {
  totalTasks: number
  activeTasks: number
  totalPosts: number
  connectedPlatforms: number
  completedTasks: number
  failedTasks: number
}

interface RecentTask {
  id: string
  title: string
  status: string
  triggered_via: string
  created_at: string
  total_steps: number | null
  completed_steps: number | null
}

const STATUS_CONFIG: Record<string, { label: string; color: string; icon: React.ElementType }> = {
  pending: { label: 'Pending', color: 'text-gray-500 bg-gray-100', icon: Clock },
  planning: { label: 'Planning', color: 'text-blue-600 bg-blue-50', icon: Loader2 },
  awaiting_approval: { label: 'Awaiting Approval', color: 'text-amber-600 bg-amber-50', icon: Clock },
  executing: { label: 'Executing', color: 'text-indigo-600 bg-indigo-50', icon: Loader2 },
  completed: { label: 'Completed', color: 'text-green-600 bg-green-50', icon: CheckCircle2 },
  failed: { label: 'Failed', color: 'text-red-600 bg-red-50', icon: AlertCircle },
  cancelled: { label: 'Cancelled', color: 'text-gray-500 bg-gray-100', icon: AlertCircle },
}

function StatusBadge({ status }: { status: string }) {
  const config = STATUS_CONFIG[status] ?? STATUS_CONFIG.pending
  const Icon = config.icon as React.ComponentType<{ className?: string }>
  return (
    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${config.color}`}>
      <Icon className="w-3 h-3" />
      {config.label}
    </span>
  )
}

export default function DashboardOverview() {
  const { user } = useAuth()
  const [stats, setStats] = useState<Stats | null>(null)
  const [recentTasks, setRecentTasks] = useState<RecentTask[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!user) return

    const supabase = createSupabaseClient()

    async function fetchData() {
      const [tasksRes, postsRes, platformsRes] = await Promise.all([
        supabase.from('tasks').select('id, title, status, triggered_via, created_at, total_steps, completed_steps').order('created_at', { ascending: false }),
        supabase.from('posts').select('id', { count: 'exact', head: true }),
        supabase.from('social_accounts').select('id', { count: 'exact', head: true }).eq('status', 'connected'),
      ])

      const tasks = tasksRes.data ?? []
      const activeStatuses = ['pending', 'planning', 'awaiting_approval', 'executing']

      setStats({
        totalTasks: tasks.length,
        activeTasks: tasks.filter(t => activeStatuses.includes(t.status)).length,
        totalPosts: postsRes.count ?? 0,
        connectedPlatforms: platformsRes.count ?? 0,
        completedTasks: tasks.filter(t => t.status === 'completed').length,
        failedTasks: tasks.filter(t => t.status === 'failed').length,
      })

      setRecentTasks(tasks.slice(0, 5))
      setLoading(false)
    }

    fetchData()
  }, [user])

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-6 h-6 animate-spin text-gray-400" />
      </div>
    )
  }

  const statCards = [
    {
      label: 'Total Tasks',
      value: stats?.totalTasks ?? 0,
      icon: ListTodo,
      href: '/dashboard/tasks',
      color: 'text-indigo-600 bg-indigo-50',
      sub: `${stats?.activeTasks ?? 0} active`,
    },
    {
      label: 'Posts',
      value: stats?.totalPosts ?? 0,
      icon: FileText,
      href: '/dashboard/posts',
      color: 'text-sky-600 bg-sky-50',
      sub: 'Published & scheduled',
    },
    {
      label: 'Completed Tasks',
      value: stats?.completedTasks ?? 0,
      icon: CheckCircle2,
      href: '/dashboard/tasks',
      color: 'text-green-600 bg-green-50',
      sub: `${stats?.failedTasks ?? 0} failed`,
    },
    {
      label: 'Connected Platforms',
      value: stats?.connectedPlatforms ?? 0,
      icon: Plug,
      href: '/dashboard/integrations',
      color: 'text-purple-600 bg-purple-50',
      sub: 'of 6 available',
    },
  ]

  return (
    <div className="p-6 max-w-6xl mx-auto space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Overview</h1>
        <p className="text-sm text-gray-500 mt-1">
          Welcome back, {user?.email?.split('@')[0]}
        </p>
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map(card => {
          const Icon = card.icon as React.ComponentType<{ className?: string }>
          return (
            <Link
              key={card.label}
              href={card.href}
              className="bg-white rounded-xl border border-gray-200 p-5 hover:shadow-md transition-shadow"
            >
              <div className="flex items-center justify-between mb-3">
                <span className="text-sm font-medium text-gray-500">{card.label}</span>
                <span className={`p-2 rounded-lg ${card.color}`}>
                  <Icon className="w-4 h-4" />
                </span>
              </div>
              <p className="text-3xl font-bold text-gray-900">{card.value}</p>
              <p className="text-xs text-gray-400 mt-1">{card.sub}</p>
            </Link>
          )
        })}
      </div>

      {/* Recent tasks */}
      <div className="bg-white rounded-xl border border-gray-200">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <h2 className="text-base font-semibold text-gray-900">Recent Tasks</h2>
          <Link href="/dashboard/tasks" className="text-sm text-indigo-600 hover:underline">
            View all
          </Link>
        </div>
        {recentTasks.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <MessageSquare className="w-10 h-10 text-gray-300 mb-3" />
            <p className="text-gray-500 font-medium">No tasks yet</p>
            <p className="text-sm text-gray-400 mt-1">
              Send a task via WhatsApp to get started
            </p>
          </div>
        ) : (
          <ul className="divide-y divide-gray-100">
            {recentTasks.map(task => (
              <li key={task.id} className="flex items-center justify-between px-6 py-4 hover:bg-gray-50">
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium text-gray-900 truncate">{task.title}</p>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="text-xs text-gray-400">
                      {new Date(task.created_at).toLocaleDateString('en-US', {
                        month: 'short',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </span>
                    <span className="text-gray-300">·</span>
                    <span className="text-xs text-gray-400 capitalize">{task.triggered_via}</span>
                    {task.total_steps ? (
                      <>
                        <span className="text-gray-300">·</span>
                        <span className="text-xs text-gray-400">
                          {task.completed_steps ?? 0}/{task.total_steps} steps
                        </span>
                      </>
                    ) : null}
                  </div>
                </div>
                <StatusBadge status={task.status} />
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Quick links */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Link
          href="/dashboard/posts"
          className="flex items-center gap-3 p-4 bg-white border border-gray-200 rounded-xl hover:shadow-md transition-shadow"
        >
          <span className="p-2 bg-sky-50 text-sky-600 rounded-lg">
            <FileText className="w-5 h-5" />
          </span>
          <div>
            <p className="text-sm font-semibold text-gray-900">Compose Post</p>
            <p className="text-xs text-gray-500">Publish to all platforms</p>
          </div>
        </Link>
        <Link
          href="/dashboard/campaigns"
          className="flex items-center gap-3 p-4 bg-white border border-gray-200 rounded-xl hover:shadow-md transition-shadow"
        >
          <span className="p-2 bg-orange-50 text-orange-600 rounded-lg">
            <Megaphone className="w-5 h-5" />
          </span>
          <div>
            <p className="text-sm font-semibold text-gray-900">New Campaign</p>
            <p className="text-xs text-gray-500">Organize your marketing</p>
          </div>
        </Link>
        <Link
          href="/dashboard/integrations"
          className="flex items-center gap-3 p-4 bg-white border border-gray-200 rounded-xl hover:shadow-md transition-shadow"
        >
          <span className="p-2 bg-purple-50 text-purple-600 rounded-lg">
            <TrendingUp className="w-5 h-5" />
          </span>
          <div>
            <p className="text-sm font-semibold text-gray-900">Connect Platforms</p>
            <p className="text-xs text-gray-500">Link social accounts</p>
          </div>
        </Link>
      </div>
    </div>
  )
}
