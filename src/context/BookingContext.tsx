
import React, {
  createContext,
  useContext,
  useState,
  ReactNode,
} from 'react';

import { Booking } from '../types/tutoring';

type BookingContextType = {
  bookings: Booking[];
  addBooking: (booking: Booking) => void;
};

const BookingContext = createContext<BookingContextType | undefined>(
  undefined
);

type BookingProviderProps = {
  children: ReactNode;
};

export function BookingProvider({ children }: BookingProviderProps) {
  const [bookings, setBookings] = useState<Booking[]>([]);

  const addBooking = (booking: Booking) => {
    setBookings((previousBookings) => [
      ...previousBookings,
      booking,
    ]);
  };

  return (
    <BookingContext.Provider
      value={{
        bookings,
        addBooking,
      }}
    >
      {children}
    </BookingContext.Provider>
  );
}

export function useBookings() {
  const context = useContext(BookingContext);

  if (!context) {
    throw new Error(
      'useBookings must be used inside a BookingProvider'
    );
  }

  return context;
}
