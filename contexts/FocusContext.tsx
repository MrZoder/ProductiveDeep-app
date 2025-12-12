import React, { createContext, useContext, useState, useEffect } from 'react';
import { supabase } from '../../services/supabase';
import { Task } from '../types/task';

export type FocusSession = {
  id: string;
  user_id: string;
  task_id: string | null;
  duration: number;
  status: 'active' | 'completed' | 'interrupted';
  started_at: string;
  completed_at: string | null;
};

type FocusContextType = {
  currentSession: FocusSession | null;
  sessions: FocusSession[];
  todaysFocusTime: number;
  startSession: (params: { task_id?: string; duration: number }) => Promise<void>;
  completeSession: () => Promise<void>;
  interruptSession: () => Promise<void>;
  refreshSessions: () => Promise<void>;
};

const FocusContext = createContext<FocusContextType | undefined>(undefined);

export function FocusProvider({ children }: { children: React.ReactNode }) {
  const [currentSession, setCurrentSession] = useState<FocusSession | null>(null);
  const [sessions, setSessions] = useState<FocusSession[]>([]);
  const [todaysFocusTime, setTodaysFocusTime] = useState(0);

  const refreshSessions = async () => {
    try {
      const { data: session } = await supabase.auth.getSession();
      if (!session?.session?.user) return;

      const { data, error } = await supabase
        .from('focus_sessions')
        .select('*')
        .eq('user_id', session.session.user.id)
        .order('started_at', { ascending: false });

      if (error) throw error;
      setSessions(data || []);
    } catch (error) {
      console.error('Error fetching sessions:', error);
    }
  };

  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (session?.user) {
        loadTodaysFocusTime();
        checkForActiveSession();
        refreshSessions();
      }
    });

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  const loadTodaysFocusTime = async () => {
    try {
      const { data: authSession } = await supabase.auth.getSession();
      if (!authSession?.session?.user) return;

      const today = new Date();
      today.setHours(0, 0, 0, 0);

      const { data, error } = await supabase
        .from('focus_sessions')
        .select('duration')
        .eq('user_id', authSession.session.user.id)
        .eq('status', 'completed')
        .gte('completed_at', today.toISOString());

      if (error) throw error;

      const totalMinutes = data?.reduce((acc, session) => acc + (session.duration || 0), 0) || 0;
      setTodaysFocusTime(totalMinutes);
    } catch (error) {
      console.error('Error loading focus time:', error);
    }
  };

  const checkForActiveSession = async () => {
    try {
      const { data: authSession } = await supabase.auth.getSession();
      if (!authSession?.session?.user) return;

      const { data, error } = await supabase
        .from('focus_sessions')
        .select('*')
        .eq('user_id', authSession.session.user.id)
        .eq('status', 'active')
        .single();

      if (error && error.code !== 'PGRST116') throw error;
      setCurrentSession(data);
    } catch (error) {
      console.error('Error checking active session:', error);
    }
  };

  const startSession = async ({ task_id, duration }: { task_id?: string; duration: number }) => {
    try {
      const { data: session } = await supabase.auth.getSession();
      if (!session?.session?.user) return;

      const { data, error } = await supabase
        .from('focus_sessions')
        .insert({
          user_id: session.session.user.id,
          task_id: task_id || null,
          duration,
          status: 'active',
          started_at: new Date().toISOString(),
        })
        .select()
        .single();

      if (error) throw error;
      setCurrentSession(data);
      await refreshSessions();
    } catch (error) {
      console.error('Error starting focus session:', error);
      throw error;
    }
  };

  const completeSession = async () => {
    if (!currentSession) return;

    try {
      const { data, error } = await supabase
        .from('focus_sessions')
        .update({
          status: 'completed',
          completed_at: new Date().toISOString(),
        })
        .eq('id', currentSession.id)
        .select()
        .single();

      if (error) throw error;
      setCurrentSession(null);
      await Promise.all([loadTodaysFocusTime(), refreshSessions()]);
    } catch (error) {
      console.error('Error completing focus session:', error);
      throw error;
    }
  };

  const interruptSession = async () => {
    if (!currentSession) return;

    try {
      const { data, error } = await supabase
        .from('focus_sessions')
        .update({
          status: 'interrupted',
          completed_at: new Date().toISOString(),
        })
        .eq('id', currentSession.id)
        .select()
        .single();

      if (error) throw error;
      setCurrentSession(null);
      await refreshSessions();
    } catch (error) {
      console.error('Error interrupting focus session:', error);
      throw error;
    }
  };

  return (
    <FocusContext.Provider value={{
      currentSession,
      sessions,
      todaysFocusTime,
      startSession,
      completeSession,
      interruptSession,
      refreshSessions,
    }}>
      {children}
    </FocusContext.Provider>
  );
}

export function useFocus() {
  const context = useContext(FocusContext);
  if (context === undefined) {
    throw new Error('useFocus must be used within a FocusProvider');
  }
  return context;
} 