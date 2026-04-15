'use client'

import { useEffect, useState, useCallback, useRef } from 'react'
import { createSupabaseClient } from '@/lib/supabase/client'
import type { RealtimeChannel } from '@supabase/supabase-js'
import type { Database } from '@/lib/auth/database.types'

type Task = Database['public']['Tables']['tasks']['Row']
type TaskStep = Database['public']['Tables']['task_plan_steps']['Row']
type TaskLog = Database['public']['Tables']['task_logs']['Row']

interface UseRealtimeTasksReturn {
  tasks: Task[]
  steps: Record<string, TaskStep[]>
  logs: Record<string, TaskLog[]>
  isConnecting: boolean
}

export function useRealtimeTasks(userId: string | undefined): UseRealtimeTasksReturn {
  const [tasks, setTasks] = useState<Task[]>([])
  const [steps, setSteps] = useState<Record<string, TaskStep[]>>({})
  const [logs, setLogs] = useState<Record<string, TaskLog[]>>({})
  const [isConnecting, setIsConnecting] = useState(false)
  const channelRef = useRef<RealtimeChannel | null>(null)

  const fetchInitialData = useCallback(async () => {
    if (!userId) return
    const supabase = createSupabaseClient()

    // Fetch tasks
    const { data: tasksData } = await supabase
      .from('tasks')
      .select('*')
      .order('created_at', { ascending: false })

    if (tasksData) {
      setTasks(tasksData)

      // Fetch steps for each task
      const taskIds = tasksData.map(t => t.id)
      if (taskIds.length > 0) {
        const { data: stepsData } = await supabase
          .from('task_plan_steps')
          .select('*')
          .in('task_id', taskIds)
          .order('step_number', { ascending: true })

        if (stepsData) {
          const stepsByTask: Record<string, TaskStep[]> = {}
          stepsData.forEach(step => {
            if (!stepsByTask[step.task_id]) {
              stepsByTask[step.task_id] = []
            }
            stepsByTask[step.task_id].push(step)
          })
          setSteps(stepsByTask)
        }

        // Fetch logs for each task
        const { data: logsData } = await supabase
          .from('task_logs')
          .select('*')
          .in('task_id', taskIds)
          .order('created_at', { ascending: true })

        if (logsData) {
          const logsByTask: Record<string, TaskLog[]> = {}
          logsData.forEach(log => {
            if (!logsByTask[log.task_id]) {
              logsByTask[log.task_id] = []
            }
            logsByTask[log.task_id].push(log)
          })
          setLogs(logsByTask)
        }
      }
    }
  }, [userId])

  useEffect(() => {
    if (!userId) return

    fetchInitialData()
    setIsConnecting(true)

    const supabase = createSupabaseClient()
    const channel = supabase.channel('dashboard-tasks')

    channel
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'tasks' },
        (payload) => {
          if (payload.new && 'user_id' in payload.new && payload.new.user_id === userId) {
            if (payload.eventType === 'INSERT') {
              setTasks(prev => [payload.new as Task, ...prev])
            } else if (payload.eventType === 'UPDATE') {
              setTasks(prev =>
                prev.map(t => (t.id === (payload.new as Task).id ? payload.new as Task : t))
              )
            } else if (payload.eventType === 'DELETE') {
              setTasks(prev => prev.filter(t => t.id !== payload.old.id))
            }
          }
        }
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'task_plan_steps' },
        (payload) => {
          if (payload.new && 'user_id' in payload.new && payload.new.user_id === userId) {
            const taskId = (payload.new as TaskStep).task_id
            if (payload.eventType === 'INSERT') {
              setSteps(prev => ({
                ...prev,
                [taskId]: [...(prev[taskId] || []), payload.new as TaskStep].sort(
                  (a, b) => a.step_number - b.step_number
                ),
              }))
            } else if (payload.eventType === 'UPDATE') {
              setSteps(prev => ({
                ...prev,
                [taskId]: (prev[taskId] || []).map(s =>
                  s.id === (payload.new as TaskStep).id ? (payload.new as TaskStep) : s
                ),
              }))
            }
          }
        }
      )
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'task_logs' },
        (payload) => {
          if (payload.new && 'user_id' in payload.new && payload.new.user_id === userId) {
            const taskId = (payload.new as TaskLog).task_id
            setLogs(prev => ({
              ...prev,
              [taskId]: [...(prev[taskId] || []), payload.new as TaskLog],
            }))
          }
        }
      )
      .subscribe((status) => {
        if (status === 'SUBSCRIBED') {
          setIsConnecting(false)
        }
      })

    channelRef.current = channel

    return () => {
      if (channelRef.current) {
        supabase.removeChannel(channelRef.current)
      }
    }
  }, [userId, fetchInitialData])

  return { tasks, steps, logs, isConnecting }
}
