
export type TutoringSession = {
  id: number;
  title: string;
  subject: string;
  tutorName: string;
  tutorYear: string;
  description: string;
  day: string;
  startTime: string;
  endTime: string;
  location: string;
  category: string;
  distanceM: number;
};

export type Booking = {
  id: string;
  sessionId: number;
  studentName: string;
  studentEmail: string;
  bookedAt: string;
};

// Supabase database types
export type DatabaseSession = {
  id: number;
  subject: string;
  tutor: string;
  category: string;
  description: string;
  day: string;
  start_time: string;
  end_time: string;
  room: string;
  lat: number;
  lng: number;
  seats: number;
  color: string;
};

export type DatabaseBooking = {
  id: number;
  user_id: string;
  session_id: number;
  student_id: string;
  topic: string;
  checked_in: boolean;
  created_at: string;
};
