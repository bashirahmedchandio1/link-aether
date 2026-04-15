-- Helpful database Views

-- View: Active tasks per user
CREATE OR REPLACE VIEW public.user_active_tasks AS
SELECT 
  p.id AS user_id,
  p.email,
  p.full_name,
  COUNT(t.id) AS total_tasks,
  COUNT(t.id) FILTER (WHERE t.status = 'pending') AS pending_tasks,
  COUNT(t.id) FILTER (WHERE t.status = 'planning') AS planning_tasks,
  COUNT(t.id) FILTER (WHERE t.status = 'executing') AS executing_tasks,
  COUNT(t.id) FILTER (WHERE t.status = 'completed') AS completed_tasks,
  COUNT(t.id) FILTER (WHERE t.status = 'failed') AS failed_tasks
FROM public.profiles p
LEFT JOIN public.tasks t ON p.id = t.user_id
GROUP BY p.id, p.email, p.full_name;

-- Grant access to authenticated users
GRANT SELECT ON public.user_active_tasks TO authenticated;

-- View: Recent task activity
CREATE OR REPLACE VIEW public.recent_task_activity AS
SELECT 
  t.id AS task_id,
  t.user_id,
  p.email AS user_email,
  t.title,
  t.status,
  t.created_at,
  t.completed_at,
  COUNT(tl.id) AS log_count
FROM public.tasks t
JOIN public.profiles p ON t.user_id = p.id
LEFT JOIN public.task_logs tl ON t.id = tl.task_id
GROUP BY t.id, t.user_id, p.email, t.title, t.status, t.created_at, t.completed_at
ORDER BY t.created_at DESC
LIMIT 100;

-- Grant access to authenticated users
GRANT SELECT ON public.recent_task_activity TO authenticated;
