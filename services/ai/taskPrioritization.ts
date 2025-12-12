import { Task } from '../supabase/tasks';
import { differenceInDays } from 'date-fns';

type TaskPriorityFactors = {
  deadlineProximity: number;  // 0-1 score based on how close the deadline is
  importance: number;         // 0-1 score based on user-set priority
  completionRate: number;     // 0-1 score based on user's task completion patterns
};

export const calculatePriorityScore = (task: Task, completedTasks: Task[]): number => {
  const factors = calculatePriorityFactors(task, completedTasks);
  
  // Weighted sum of factors (weights can be adjusted based on importance)
  const weights = {
    deadlineProximity: 0.4,
    importance: 0.4,
    completionRate: 0.2
  };

  return (
    factors.deadlineProximity * weights.deadlineProximity +
    factors.importance * weights.importance +
    factors.completionRate * weights.completionRate
  );
};

const calculatePriorityFactors = (task: Task, completedTasks: Task[]): TaskPriorityFactors => {
  return {
    deadlineProximity: calculateDeadlineProximity(task),
    importance: calculateImportance(task),
    completionRate: calculateCompletionRate(task, completedTasks)
  };
};

const calculateDeadlineProximity = (task: Task): number => {
  if (!task.due_date) return 0.5; // Default score for tasks without deadline

  const daysUntilDue = differenceInDays(new Date(task.due_date), new Date());
  
  // Score decreases as days until deadline increases
  // 0 days = 1.0, 7 days = 0.5, 14+ days = 0.1
  if (daysUntilDue <= 0) return 1.0;
  if (daysUntilDue >= 14) return 0.1;
  
  return 1 - (daysUntilDue / 14) * 0.9;
};

const calculateImportance = (task: Task): number => {
  // Convert priority (1-5) to 0-1 scale
  return task.priority ? (task.priority - 1) / 4 : 0.5;
};

const calculateCompletionRate = (task: Task, completedTasks: Task[]): number => {
  // Calculate completion rate based on similar tasks
  const similarTasks = completedTasks.filter(t => 
    t.category === task.category || 
    Math.abs(t.priority - (task.priority || 0)) <= 1
  );
  
  if (similarTasks.length === 0) return 0.5;

  // Calculate average completion time for similar tasks
  const completionTimes = similarTasks.map(t => {
    if (!t.completed_at || !t.created_at) return null;
    return differenceInDays(new Date(t.completed_at), new Date(t.created_at));
  }).filter((time): time is number => time !== null);

  if (completionTimes.length === 0) return 0.5;

  const avgCompletionTime = completionTimes.reduce((a, b) => a + b, 0) / completionTimes.length;
  
  // Score based on typical completion time (shorter = higher priority)
  // 0 days = 1.0, 7 days = 0.5, 14+ days = 0.1
  if (avgCompletionTime <= 0) return 1.0;
  if (avgCompletionTime >= 14) return 0.1;
  
  return 1 - (avgCompletionTime / 14) * 0.9;
}; 