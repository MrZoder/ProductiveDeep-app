import { supabase } from './client';

export type FocusSession = {
  id: string;
  user_id: string;
  task_id: string | null;
  duration: number; // in minutes
  status: 'active' | 'completed' | 'interrupted';
  started_at: string;
  completed_at: string | null;
};

export type CreateFocusSessionInput = {
  task_id?: string;
  duration: number;
};

export const focusService = {
  async createSession(session: CreateFocusSessionInput): Promise<FocusSession | null> {
    const { data, error } = await supabase
      .from('focus_sessions')
      .insert({
        ...session,
        status: 'active',
        started_at: new Date().toISOString(),
      })
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  async completeSession(id: string): Promise<FocusSession | null> {
    const { data, error } = await supabase
      .from('focus_sessions')
      .update({
        status: 'completed',
        completed_at: new Date().toISOString(),
      })
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  async interruptSession(id: string): Promise<FocusSession | null> {
    const { data, error } = await supabase
      .from('focus_sessions')
      .update({
        status: 'interrupted',
        completed_at: new Date().toISOString(),
      })
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  async getFocusSessions(): Promise<FocusSession[]> {
    const { data, error } = await supabase
      .from('focus_sessions')
      .select('*')
      .order('started_at', { ascending: false });

    if (error) throw error;
    return data || [];
  },

  async getTodaysFocusTime(): Promise<number> {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const { data, error } = await supabase
      .from('focus_sessions')
      .select('duration')
      .gte('started_at', today.toISOString())
      .eq('status', 'completed');

    if (error) throw error;
    return data?.reduce((total, session) => total + session.duration, 0) || 0;
  },
}; 