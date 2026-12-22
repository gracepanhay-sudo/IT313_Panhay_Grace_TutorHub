
import { supabase } from './supabase';
import { DatabaseSession } from '../types/tutoring';

export async function getSessions(): Promise<DatabaseSession[]> {
  const { data, error } = await supabase
    .from('sessions')
    .select('*')
    .order('day', { ascending: true });

  if (error) {
    throw new Error(error.message);
  }

  return data as DatabaseSession[];
}
