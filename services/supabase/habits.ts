import { supabase } from './client';

export type Habit = {
  id: string;
  user_id: string;
  name: string;
  description: string | null;
  frequency: 'daily' | 'weekly' | 'monthly';
  target_count: number;
  current_streak: number;
  longest_streak: number;
  created_at: string;
  last_tracked: string | null;
};

export type CreateHabitInput = Omit<Habit, 'id' | 'user_id' | 'created_at' | 'last_tracked' | 'current_streak' | 'longest_streak'>;

export const habitsService = {
  async createHabit(habit: CreateHabitInput): Promise<Habit | null> {
    const { data, error } = await supabase
      .from('habits')
      .insert({
        ...habit,
        current_streak: 0,
        longest_streak: 0,
      })
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  async updateHabit(id: string, updates: Partial<Habit>): Promise<Habit | null> {
    const { data, error } = await supabase
      .from('habits')
      .update(updates)
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  async deleteHabit(id: string): Promise<void> {
    const { error } = await supabase
      .from('habits')
      .delete()
      .eq('id', id);

    if (error) throw error;
  },

  async getHabits(): Promise<Habit[]> {
    const { data, error } = await supabase
      .from('habits')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) throw error;
    return data || [];
  },

  async trackHabit(id: string, notes?: string): Promise<Habit | null> {
    // First, get the current habit data
    const { data: habit, error: fetchError } = await supabase
      .from('habits')
      .select('*')
      .eq('id', id)
      .single();

    if (fetchError) throw fetchError;
    if (!habit) return null;

    // Calculate streak
    const now = new Date();
    const lastTracked = habit.last_tracked ? new Date(habit.last_tracked) : null;
    let currentStreak = habit.current_streak;
    let longestStreak = habit.longest_streak;

    // For daily habits, check if the last track was yesterday or today
    if (habit.frequency === 'daily') {
      if (!lastTracked || isYesterdayOrToday(lastTracked, now)) {
        currentStreak += 1;
        longestStreak = Math.max(currentStreak, longestStreak);
      } else {
        currentStreak = 1;
      }
    }
    // Add similar logic for weekly and monthly habits

    // Create habit log entry
    const { error: logError } = await supabase
      .from('habit_logs')
      .insert({
        habit_id: id,
        notes,
        completed_at: now.toISOString(),
      });

    if (logError) throw logError;

    // Update habit with new streak and last tracked time
    const { data: updatedHabit, error: updateError } = await supabase
      .from('habits')
      .update({
        current_streak: currentStreak,
        longest_streak: longestStreak,
        last_tracked: now.toISOString(),
      })
      .eq('id', id)
      .select()
      .single();

    if (updateError) throw updateError;
    return updatedHabit;
  },
};

function isYesterdayOrToday(date: Date, now: Date): boolean {
  const yesterday = new Date(now);
  yesterday.setDate(yesterday.getDate() - 1);
  
  return (
    date.getFullYear() === now.getFullYear() &&
    date.getMonth() === now.getMonth() &&
    (date.getDate() === now.getDate() || date.getDate() === yesterday.getDate())
  );
} 