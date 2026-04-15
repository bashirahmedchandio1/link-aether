-- Create task logs table for detailed execution tracking

CREATE TABLE IF NOT EXISTS public.task_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  task_id UUID NOT NULL REFERENCES public.tasks(id) ON DELETE CASCADE,
  level TEXT NOT NULL DEFAULT 'info' CHECK (level IN ('info', 'warn', 'error', 'debug')),
  message TEXT NOT NULL,
  metadata JSONB,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE public.task_logs ENABLE ROW LEVEL SECURITY;

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_task_logs_task_id ON public.task_logs(task_id);
CREATE INDEX IF NOT EXISTS idx_task_logs_created_at ON public.task_logs(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_task_logs_level ON public.task_logs(level);

-- RLS Policies for task_logs

-- Users can view logs for their own tasks
CREATE POLICY "Users can view own task logs"
  ON public.task_logs
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.tasks 
      WHERE tasks.id = task_logs.task_id 
      AND tasks.user_id = auth.uid()
    )
  );

-- System can insert logs (typically done by backend/edge functions)
-- For development, allow authenticated users
CREATE POLICY "Authenticated users can insert task logs"
  ON public.task_logs
  FOR INSERT
  WITH CHECK (auth.role() = 'authenticated');
