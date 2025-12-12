import React, { createContext, useContext, useState, useEffect } from 'react';
import { habitsService, Habit, CreateHabitInput } from '../services/supabase/habits';
import { useAuth } from './AuthContext';

type HabitContextType = {
  habits: Habit[];
  loading: boolean;
  error: string | null;
  createHabit: (habit: CreateHabitInput) => Promise<void>;
  updateHabit: (id: string, updates: Partial<Habit>) => Promise<void>;
  deleteHabit: (id: string) => Promise<void>;
  trackHabit: (id: string, notes?: string) => Promise<void>;
  refreshHabits: () => Promise<void>;
};

const HabitContext = createContext<HabitContextType | undefined>(undefined);

export function HabitProvider({ children }: { children: React.ReactNode }) {
  const [habits, setHabits] = useState<Habit[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { session } = useAuth();

  const refreshHabits = async () => {
    try {
      setLoading(true);
      setError(null);
      const fetchedHabits = await habitsService.getHabits();
      setHabits(fetchedHabits);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch habits');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (session) {
      refreshHabits();
    }
  }, [session]);

  const createHabit = async (habit: CreateHabitInput) => {
    try {
      const newHabit = await habitsService.createHabit(habit);
      if (newHabit) {
        setHabits(prev => [...prev, newHabit]);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create habit');
      throw err;
    }
  };

  const updateHabit = async (id: string, updates: Partial<Habit>) => {
    try {
      const updatedHabit = await habitsService.updateHabit(id, updates);
      if (updatedHabit) {
        setHabits(prev => prev.map(habit => habit.id === id ? updatedHabit : habit));
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update habit');
      throw err;
    }
  };

  const deleteHabit = async (id: string) => {
    try {
      await habitsService.deleteHabit(id);
      setHabits(prev => prev.filter(habit => habit.id !== id));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete habit');
      throw err;
    }
  };

  const trackHabit = async (id: string, notes?: string) => {
    try {
      const updatedHabit = await habitsService.trackHabit(id, notes);
      if (updatedHabit) {
        setHabits(prev => prev.map(habit => habit.id === id ? updatedHabit : habit));
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to track habit');
      throw err;
    }
  };

  const value = {
    habits,
    loading,
    error,
    createHabit,
    updateHabit,
    deleteHabit,
    trackHabit,
    refreshHabits,
  };

  return (
    <HabitContext.Provider value={value}>
      {children}
    </HabitContext.Provider>
  );
}

export function useHabit() {
  const context = useContext(HabitContext);
  if (context === undefined) {
    throw new Error('useHabit must be used within a HabitProvider');
  }
  return context;
} 