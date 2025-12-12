export type TaskCategory = 'work' | 'personal' | 'fitness' | 'learning' | 'custom';
export type TaskPriority = 1 | 2 | 3 | 4 | 5;

export interface Task {
  id: string;
  user_id: string;
  title: string;
  description: string | null;
  category: TaskCategory;
  priority: TaskPriority;
  due_date: string | null;
  status: 'todo' | 'in_progress' | 'completed';
  ai_priority_score: number;
  created_at: string;
  completed_at: string | null;
} 