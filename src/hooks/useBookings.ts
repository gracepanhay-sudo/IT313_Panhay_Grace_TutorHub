
import {
  useQuery,
  useMutation,
  useQueryClient,
} from '@tanstack/react-query';

import {
  getBookings,
  createBooking,
  cancelBooking,
  checkInBooking,
} from '../services/bookingsApi';

export function useBookings() {
  return useQuery({
    queryKey: ['bookings'],
    queryFn: getBookings,
  });
}

export function useBookSession() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createBooking,
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: ['bookings'],
      });
    },
  });
}

export function useCancelBooking() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: cancelBooking,
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: ['bookings'],
      });
    },
  });
}

export function useCheckInBooking() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: checkInBooking,
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: ['bookings'],
      });
    },
  });
}
