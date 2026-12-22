import { supabase } from './supabase';
import { DatabaseBooking } from '../types/tutoring';

type CreateBookingInput = {
  session_id: number;
  student_id: string;
  topic: string;
};

export async function getBookings(): Promise<DatabaseBooking[]> {
  const { data, error } = await supabase
    .from('bookings')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) {
    throw new Error(error.message);
  }

  return data as DatabaseBooking[];
}

export async function createBooking(
  booking: CreateBookingInput
): Promise<DatabaseBooking> {
  const { data, error } = await supabase
    .from('bookings')
    .insert({
      session_id: booking.session_id,
      student_id: booking.student_id,
      topic: booking.topic,
    })
    .select()
    .single();

  if (error) {
    throw new Error(error.message);
  }

  return data as DatabaseBooking;
}

export async function cancelBooking(
  bookingId: number
): Promise<void> {
  const { error } = await supabase
    .from('bookings')
    .delete()
    .eq('id', bookingId);

  if (error) {
    throw new Error(error.message);
  }
}


export async function checkInBooking(
  bookingId: number
): Promise<void> {
  const { error } = await supabase
    .from('bookings')
    .update({ checked_in: true })
    .eq('id', bookingId);

  if (error) {
    throw new Error(error.message);
  }
}