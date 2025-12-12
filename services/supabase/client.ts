import { createClient } from '@supabase/supabase-js';
import AsyncStorage from '@react-native-async-storage/async-storage';

const supabaseUrl = 'https://exbktrglrjkbklmrxbfj.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImV4Ymt0cmdscmprYmtsbXJ4YmZqIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NDI0NTM3MTUsImV4cCI6MjA1ODAyOTcxNX0.g6WGQg2L5bFZYKVeEFyO_iPsO1PNFJOwPuXkit7O-qI';

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    storage: AsyncStorage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});

export default supabase; 