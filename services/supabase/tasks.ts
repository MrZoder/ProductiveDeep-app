import { supabase } from './client';
import { calculatePriorityScore } from '../ai/taskPrioritization';
import { Task, TaskCategory, TaskPriority } from '@/types/task';

export type CreateTaskInput = {
  title: string;
  description: string | null;
  category: TaskCategory;
  priority: TaskPriority;
  due_date: string | null;
  status: 'todo' | 'in_progress' | 'completed';
};

export const tasksService = {
  async createTask(task: CreateTaskInput): Promise<Task | null> {
    try {
      // Get completed tasks for AI scoring
      const { data: completedTasks } = await supabase
        .from('tasks')
        .select('*')
        .eq('status', 'completed');

      const newTask = {
        ...task,
        created_at: new Date().toISOString(),
        completed_at: null,
        ai_priority_score: calculatePriorityScore(task as Task, completedTasks || [])
      };

      const { data, error } = await supabase
        .from('tasks')
        .insert([newTask])
        .select()
        .single();

      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Error creating task:', error);
      return null;
    }
  },

  async updateTask(id: string, updates: Partial<Task>): Promise<Task | null> {
    try {
      // Get completed tasks for AI scoring if priority-related fields changed
      let aiPriorityScore;
      if (updates.priority || updates.due_date || updates.category) {
        const { data: task } = await supabase
          .from('tasks')
          .select('*')
          .eq('id', id)
          .single();

        const { data: completedTasks } = await supabase
          .from('tasks')
          .select('*')
          .eq('status', 'completed');

        if (task) {
          const updatedTask = { ...task, ...updates };
          aiPriorityScore = calculatePriorityScore(updatedTask, completedTasks || []);
        }
      }

      const { data, error } = await supabase
        .from('tasks')
        .update({
          ...updates,
          ...(aiPriorityScore !== undefined && { ai_priority_score: aiPriorityScore })
        })
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Error updating task:', error);
      return null;
    }
  },

  async deleteTask(id: string): Promise<boolean> {
    try {
      const { error } = await supabase
        .from('tasks')
        .delete()
        .eq('id', id);

      if (error) throw error;
      return true;
    } catch (error) {
      console.error('Error deleting task:', error);
      return false;
    }
  },

  async getTasks(): Promise<Task[]> {
    try {
      const { data, error } = await supabase
        .from('tasks')
        .select('*')
        .order('ai_priority_score', { ascending: false });

      if (error) throw error;
      return data || [];
    } catch (error) {
      console.error('Error getting tasks:', error);
      return [];
    }
  },

  async completeTask(id: string): Promise<Task | null> {
    try {
      const { data, error } = await supabase
        .from('tasks')
        .update({
          status: 'completed',
          completed_at: new Date().toISOString(),
          ai_priority_score: 0 // Completed tasks have no priority
        })
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Error completing task:', error);
      return null;
    }
  },

  async updatePriorities(): Promise<boolean> {
    try {
      const { data: tasks } = await supabase
        .from('tasks')
        .select('*')
        .neq('status', 'completed');

      const { data: completedTasks } = await supabase
        .from('tasks')
        .select('*')
        .eq('status', 'completed');

      if (!tasks) return false;

      // Update each task's priority score
      const updates = tasks.map(task => ({
        id: task.id,
        ai_priority_score: calculatePriorityScore(task, completedTasks || [])
      }));

      // Batch update all tasks
      const { error } = await supabase
        .from('tasks')
        .upsert(updates);

      if (error) throw error;
      return true;
    } catch (error) {
      console.error('Error updating priorities:', error);
      return false;
    }
  }
}; 