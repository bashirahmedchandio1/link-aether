'use client'

import { useState } from 'react'
import { useAuth } from '@/lib/auth/auth-context'
import { useRealtimeTasks } from '@/lib/supabase/realtime'
import {
  CheckCircle2,
  XCircle,
  Clock,
  Loader2,
  AlertCircle,
  ChevronDown,
  ChevronUp,
  ThumbsUp,
  ThumbsDown,
  MessageSquare,
  Wifi,
  WifiOff,
  Terminal,
} from 'lucide-react'

type TaskStatus =
  | 'pending'
  | 'planning'
  | 'awaiting_approval'
  | 'executing'
  | 'completed'
  | 'failed'
  | 'cancelled'

type StepStatus = 'pending' | 'running' | 'completed' | 'failed' | 'skipped'

const TASK_STATUS_CONFIG: Record<
  TaskStatus,
  { label: string; badgeClass: string; icon: React.ElementType; animate?: boolean }
> = {
  pending: { label: 'Pending', badgeClass: 'text-gray-600 bg-gray-100', icon: Clock },
  planning: { label: 'Planning…', badgeClass: 'text-blue-600 bg-blue-50', icon: Loader2, animate: true },
  awaiting_approval: { label: 'Awaiting Approval', badgeClass: 'text-amber-700 bg-amber-50', icon: Clock },
  executing: { label: 'Executing', badgeClass: 'text-indigo-600 bg-indigo-50', icon: Loader2, animate: true },
  completed: { label: 'Completed', badgeClass: 'text-green-700 bg-green-50', icon: CheckCircle2 },
  failed: { label: 'Failed', badgeClass: 'text-red-700 bg-red-50', icon: XCircle },
  cancelled: { label: 'Cancelled', badgeClass: 'text-gray-500 bg-gray-100', icon: XCircle },
}

const STEP_STATUS_CONFIG: Record<StepStatus, { icon: React.ElementType; class: string }> = {
  pending: { icon: Clock, class: 'text-gray-400' },
  running: { icon: Loader2, class: 'text-indigo-500 animate-spin' },
  completed: { icon: CheckCircle2, class: 'text-green-500' },
  failed: { icon: XCircle, class: 'text-red-500' },
  skipped: { icon: AlertCircle, class: 'text-gray-300' },
}

const LOG_LEVEL_CLASS: Record<string, string> = {
  info: 'text-gray-600',
  warning: 'text-amber-600',
  error: 'text-red-600',
}

const AGENT_API = process.env.NEXT_PUBLIC_AGENT_API_URL ?? 'http://localhost:8000'

const STATUS_FILTERS: { value: string; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'awaiting_approval', label: 'Awaiting Approval' },
  { value: 'executing', label: 'Executing' },
  { value: 'completed', label: 'Completed' },
  { value: 'failed', label: 'Failed' },
]

function TaskStatusBadge({ status }: { status: string }) {
  const config = TASK_STATUS_CONFIG[status as TaskStatus] ?? TASK_STATUS_CONFIG.pending
  const Icon = config.icon as React.ComponentType<{ className?: string }>
  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${config.badgeClass}`}>
      <Icon className={`w-3 h-3 ${config.animate ? 'animate-spin' : ''}`} />
      {config.label}
    </span>
  )
}

interface TaskCardProps {
  task: {
    id: string
    title: string
    original_message: string
    status: string
    triggered_via: string
    total_steps: number | null
    completed_steps: number | null
    summary: string | null
    created_at: string
    completed_at: string | null
  }
  steps: Array<{
    id: string
    step_number: number
    description: string
    tool_name: string
    status: string
    error_message: string | null
    started_at: string | null
    completed_at: string | null
  }>
  logs: Array<{
    id: string
    level: string
    event: string
    message: string
    created_at: string
  }>
  userToken: string | null
}

function TaskCard({ task, steps, logs, userToken }: TaskCardProps) {
  const [expanded, setExpanded] = useState(false)
  const [showLogs, setShowLogs] = useState(false)
  const [approving, setApproving] = useState(false)
  const [rejecting, setRejecting] = useState(false)
  const [actionError, setActionError] = useState<string | null>(null)

  const isAwaiting = task.status === 'awaiting_approval'
  const hasSteps = steps.length > 0
  const progress = task.total_steps
    ? Math.round(((task.completed_steps ?? 0) / task.total_steps) * 100)
    : 0

  async function handleApprove() {
    setApproving(true)
    setActionError(null)
    try {
      const res = await fetch(`${AGENT_API}/tasks/${task.id}/approve`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(userToken ? { Authorization: `Bearer ${userToken}` } : {}),
        },
      })
      if (!res.ok) {
        const body = await res.json().catch(() => ({}))
        setActionError(body.detail ?? 'Failed to approve task')
      }
    } catch {
      setActionError('Could not reach agent backend')
    } finally {
      setApproving(false)
    }
  }

  async function handleReject() {
    setRejecting(true)
    setActionError(null)
    try {
      const res = await fetch(`${AGENT_API}/tasks/${task.id}/reject`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(userToken ? { Authorization: `Bearer ${userToken}` } : {}),
        },
      })
      if (!res.ok) {
        const body = await res.json().catch(() => ({}))
        setActionError(body.detail ?? 'Failed to reject task')
      }
    } catch {
      setActionError('Could not reach agent backend')
    } finally {
      setRejecting(false)
    }
  }

  return (
    <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
      {/* Header */}
      <div className="p-4 flex items-start gap-3">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <TaskStatusBadge status={task.status} />
            <span className="text-xs text-gray-400 capitalize">{task.triggered_via}</span>
          </div>
          <h3 className="text-sm font-semibold text-gray-900 mt-1.5 truncate">{task.title}</h3>
          <p className="text-xs text-gray-500 mt-0.5 line-clamp-2">{task.original_message}</p>
        </div>
        <div className="text-right shrink-0">
          <p className="text-xs text-gray-400">
            {new Date(task.created_at).toLocaleDateString('en-US', {
              month: 'short',
              day: 'numeric',
              hour: '2-digit',
              minute: '2-digit',
            })}
          </p>
        </div>
      </div>

      {/* Progress bar */}
      {task.total_steps ? (
        <div className="px-4 pb-2">
          <div className="flex items-center justify-between mb-1">
            <span className="text-xs text-gray-500">
              {task.completed_steps ?? 0} / {task.total_steps} steps
            </span>
            <span className="text-xs text-gray-500">{progress}%</span>
          </div>
          <div className="w-full bg-gray-100 rounded-full h-1.5">
            <div
              className="bg-indigo-500 h-1.5 rounded-full transition-all duration-500"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      ) : null}

      {/* Approval buttons */}
      {isAwaiting && (
        <div className="px-4 py-3 bg-amber-50 border-t border-amber-100">
          <p className="text-xs font-medium text-amber-700 mb-2">Approve this plan to start execution</p>
          {actionError && (
            <p className="text-xs text-red-600 mb-2">{actionError}</p>
          )}
          <div className="flex gap-2">
            <button
              onClick={handleApprove}
              disabled={approving || rejecting}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-green-600 hover:bg-green-700 text-white text-xs font-medium rounded-lg disabled:opacity-50 transition-colors"
            >
              {approving ? <Loader2 className="w-3 h-3 animate-spin" /> : <ThumbsUp className="w-3 h-3" />}
              Approve
            </button>
            <button
              onClick={handleReject}
              disabled={approving || rejecting}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-white hover:bg-red-50 text-red-600 border border-red-200 text-xs font-medium rounded-lg disabled:opacity-50 transition-colors"
            >
              {rejecting ? <Loader2 className="w-3 h-3 animate-spin" /> : <ThumbsDown className="w-3 h-3" />}
              Reject
            </button>
          </div>
        </div>
      )}

      {/* Summary */}
      {task.summary && (
        <div className="px-4 py-3 bg-green-50 border-t border-green-100">
          <p className="text-xs font-medium text-green-700 mb-0.5">Summary</p>
          <p className="text-xs text-green-600">{task.summary}</p>
        </div>
      )}

      {/* Expand toggle */}
      {(hasSteps || logs.length > 0) && (
        <div className="border-t border-gray-100">
          <button
            onClick={() => setExpanded(v => !v)}
            className="flex items-center justify-between w-full px-4 py-2.5 text-xs text-gray-500 hover:bg-gray-50 transition-colors"
          >
            <span>{expanded ? 'Hide details' : 'Show steps & logs'}</span>
            {expanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          </button>

          {expanded && (
            <div className="px-4 pb-4 space-y-4">
              {/* Steps */}
              {hasSteps && (
                <div>
                  <p className="text-xs font-semibold text-gray-600 mb-2">Execution Plan</p>
                  <ul className="space-y-2">
                    {steps.map(step => {
                      const sConfig = STEP_STATUS_CONFIG[step.status as StepStatus] ?? STEP_STATUS_CONFIG.pending
                      const SIcon = sConfig.icon as React.ComponentType<{ className?: string }>
                      return (
                        <li key={step.id} className="flex items-start gap-2.5">
                          <SIcon className={`w-4 h-4 mt-0.5 shrink-0 ${sConfig.class}`} />
                          <div className="flex-1 min-w-0">
                            <p className="text-xs text-gray-800">
                              <span className="font-medium text-gray-400 mr-1.5">{step.step_number}.</span>
                              {step.description}
                            </p>
                            <p className="text-[10px] text-gray-400 mt-0.5">{step.tool_name}</p>
                            {step.error_message && (
                              <p className="text-[10px] text-red-500 mt-0.5">{step.error_message}</p>
                            )}
                          </div>
                          {step.completed_at && (
                            <span className="text-[10px] text-gray-400 shrink-0">
                              {new Date(step.completed_at).toLocaleTimeString('en-US', {
                                hour: '2-digit',
                                minute: '2-digit',
                              })}
                            </span>
                          )}
                        </li>
                      )
                    })}
                  </ul>
                </div>
              )}

              {/* Logs toggle */}
              {logs.length > 0 && (
                <div>
                  <button
                    onClick={() => setShowLogs(v => !v)}
                    className="flex items-center gap-1.5 text-xs text-gray-500 hover:text-gray-700 mb-2"
                  >
                    <Terminal className="w-3.5 h-3.5" />
                    {showLogs ? 'Hide' : 'Show'} logs ({logs.length})
                  </button>
                  {showLogs && (
                    <div className="bg-gray-950 rounded-lg p-3 max-h-48 overflow-y-auto font-mono">
                      {logs.map(log => (
                        <div key={log.id} className="flex gap-2 text-[11px] leading-5">
                          <span className="text-gray-500 shrink-0">
                            {new Date(log.created_at).toLocaleTimeString('en-US', {
                              hour: '2-digit',
                              minute: '2-digit',
                              second: '2-digit',
                            })}
                          </span>
                          <span className={`${LOG_LEVEL_CLASS[log.level] ?? 'text-gray-400'} uppercase text-[9px] font-bold mt-0.5 shrink-0`}>
                            {log.level}
                          </span>
                          <span className="text-gray-300">{log.message}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  )
}

export default function TasksPage() {
  const { user, session } = useAuth()
  const { tasks, steps, logs, isConnecting } = useRealtimeTasks(user?.id)
  const [filter, setFilter] = useState('all')

  const userToken = session?.access_token ?? null

  const filteredTasks = filter === 'all'
    ? tasks
    : tasks.filter(t => t.status === filter)

  return (
    <div className="p-6 max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Tasks</h1>
          <p className="text-sm text-gray-500 mt-1">Real-time agent task monitoring</p>
        </div>
        <div className="flex items-center gap-1.5">
          {isConnecting ? (
            <>
              <Loader2 className="w-3.5 h-3.5 animate-spin text-amber-500" />
              <span className="text-xs text-amber-600">Connecting…</span>
            </>
          ) : (
            <>
              <Wifi className="w-3.5 h-3.5 text-green-500" />
              <span className="text-xs text-green-600">Live</span>
            </>
          )}
        </div>
      </div>

      {/* Filters */}
      <div className="flex gap-2 flex-wrap">
        {STATUS_FILTERS.map(f => (
          <button
            key={f.value}
            onClick={() => setFilter(f.value)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
              filter === f.value
                ? 'bg-indigo-600 text-white'
                : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50'
            }`}
          >
            {f.label}
            {f.value !== 'all' && (
              <span className="ml-1.5 opacity-70">
                {tasks.filter(t => t.status === f.value).length}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Task list */}
      {filteredTasks.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-24 text-center bg-white rounded-xl border border-gray-200">
          <MessageSquare className="w-10 h-10 text-gray-300 mb-3" />
          <p className="text-gray-500 font-medium">No tasks found</p>
          <p className="text-sm text-gray-400 mt-1">
            {filter === 'all'
              ? 'Send a task via WhatsApp to get started'
              : `No tasks with status "${filter}"`}
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredTasks.map(task => (
            <TaskCard
              key={task.id}
              task={task}
              steps={steps[task.id] ?? []}
              logs={logs[task.id] ?? []}
              userToken={userToken}
            />
          ))}
        </div>
      )}
    </div>
  )
}
