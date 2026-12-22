
import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  ActivityIndicator,
  Pressable,
  Alert,
} from 'react-native';

import {
  useBookings,
  useCancelBooking,
  useCheckInBooking,
} from '../hooks/useBookings';

import { useSessions } from '../hooks/useSessions';

import {
  calculateDistance,
  getCurrentLocation,
  isWithinCheckInRange,
} from '../services/locationService';

import { DatabaseBooking } from '../types/tutoring';

const formatTime = (time: string) => time.slice(0, 5);

const convertTimeToMinutes = (time: string) => {
  const [hours, minutes] = time.split(':').map(Number);
  return hours * 60 + minutes;
};

const hasTimeConflict = (
  firstStart: string,
  firstEnd: string,
  secondStart: string,
  secondEnd: string
) => {
  return (
    convertTimeToMinutes(firstStart) <
      convertTimeToMinutes(secondEnd) &&
    convertTimeToMinutes(firstEnd) >
      convertTimeToMinutes(secondStart)
  );
};

export default function MyBookingsScreen() {
  const bookingsQuery = useBookings();
  const sessionsQuery = useSessions();
  const cancelMutation = useCancelBooking();
  const checkInMutation = useCheckInBooking();

  const bookings = bookingsQuery.data ?? [];
  const sessions = sessionsQuery.data ?? [];

  const findSession = (sessionId: number) => {
    return sessions.find((item) => item.id === sessionId);
  };

  const hasBookingConflict = (booking: DatabaseBooking) => {
    const currentSession = findSession(booking.session_id);

    if (!currentSession) {
      return false;
    }

    return bookings.some((otherBooking) => {
      if (otherBooking.id === booking.id) {
        return false;
      }

      const otherSession = findSession(otherBooking.session_id);

      if (!otherSession) {
        return false;
      }

      const sameDay = otherSession.day === currentSession.day;

      const overlappingTime = hasTimeConflict(
        currentSession.start_time,
        currentSession.end_time,
        otherSession.start_time,
        otherSession.end_time
      );

      return sameDay && overlappingTime;
    });
  };

  const handleCancelBooking = (bookingId: number) => {
    Alert.alert(
      'Cancel Booking',
      'Are you sure you want to cancel this tutoring session?',
      [
        {
          text: 'Keep Booking',
          style: 'cancel',
        },
        {
          text: 'Cancel Booking',
          style: 'destructive',
          onPress: () => {
            cancelMutation.mutate(bookingId, {
              onSuccess: () => {
                Alert.alert(
                  'Success',
                  'Your booking has been cancelled.'
                );
              },
              onError: (error) => {
                Alert.alert(
                  'Cancellation Failed',
                  error.message
                );
              },
            });
          },
        },
      ]
    );
  };

  const handleCheckIn = async (booking: DatabaseBooking) => {
    const session = findSession(booking.session_id);

    if (!session) {
      Alert.alert('Error', 'Session information is unavailable.');
      return;
    }

    if (booking.checked_in) {
      Alert.alert('Already Checked In', 'You have checked in already.');
      return;
    }

    try {
      const currentLocation = await getCurrentLocation();

      const distance = calculateDistance(
        currentLocation.latitude,
        currentLocation.longitude,
        Number(session.lat),
        Number(session.lng)
      );

      if (!isWithinCheckInRange(distance)) {
        Alert.alert(
          'Too Far Away',
          `You are approximately ${Math.round(distance)} meters away. You must be within 200 meters of the tutoring location to check in.`
        );
        return;
      }

      checkInMutation.mutate(booking.id, {
        onSuccess: () => {
          Alert.alert(
            'Check-in Successful',
            'Your attendance has been recorded!'
          );
        },
        onError: (error) => {
          Alert.alert('Check-in Failed', error.message);
        },
      });
    } catch (error) {
      Alert.alert(
        'Location Error',
        error instanceof Error
          ? error.message
          : 'Unable to get your current location.'
      );
    }
  };

  if (bookingsQuery.isLoading || sessionsQuery.isLoading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#2563EB" />
        <Text style={styles.infoText}>Loading your bookings...</Text>
      </View>
    );
  }

  if (bookingsQuery.isError || sessionsQuery.isError) {
    return (
      <View style={styles.centerContainer}>
        <Text style={styles.errorTitle}>
          Unable to Load Bookings
        </Text>

        <Text style={styles.infoText}>
          {bookingsQuery.error?.message ||
            sessionsQuery.error?.message ||
            'Something went wrong.'}
        </Text>

        <Pressable
          style={styles.retryButton}
          onPress={() => {
            bookingsQuery.refetch();
            sessionsQuery.refetch();
          }}
        >
          <Text style={styles.retryText}>Try Again</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.appName}>TutorHub</Text>
        <Text style={styles.heading}>My Bookings</Text>
        <Text style={styles.subtitle}>
          View and manage your tutoring sessions.
        </Text>
      </View>

      <View style={styles.listHeader}>
        <Text style={styles.sectionTitle}>Your Reservations</Text>
        <Text style={styles.count}>
          {bookings.length} booking(s)
        </Text>
      </View>

      <FlatList
        data={bookings}
        keyExtractor={(item) => String(item.id)}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        refreshing={bookingsQuery.isFetching}
        onRefresh={() => {
          bookingsQuery.refetch();
          sessionsQuery.refetch();
        }}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyTitle}>No Bookings Yet</Text>
            <Text style={styles.emptyText}>
              Your booked tutoring sessions will appear here.
            </Text>
          </View>
        }
        renderItem={({ item }) => {
          const session = findSession(item.session_id);

          if (!session) {
            return (
              <View style={styles.bookingCard}>
                <Text style={styles.sessionTitle}>
                  Session information unavailable
                </Text>
                <Text style={styles.value}>
                  Booking ID: {item.id}
                </Text>
              </View>
            );
          }

          const hasConflict = hasBookingConflict(item);

          return (
            <View style={styles.bookingCard}>
              <View style={styles.topRow}>
                <Text style={styles.category}>
                  {session.category}
                </Text>

                <View
                  style={[
                    styles.statusBadge,
                    item.checked_in
                      ? styles.checkedInBadge
                      : hasConflict
                        ? styles.conflictBadge
                        : styles.submittedBadge,
                  ]}
                >
                  <Text
                    style={[
                      styles.status,
                      item.checked_in
                        ? styles.checkedInText
                        : hasConflict
                          ? styles.conflictText
                          : styles.submittedText,
                    ]}
                  >
                    {item.checked_in
                      ? 'Checked In'
                      : hasConflict
                        ? 'Conflict'
                        : 'Submitted'}
                  </Text>
                </View>
              </View>

              <Text style={styles.sessionTitle}>
                {session.subject}
              </Text>

              <Text style={styles.subject}>
                Tutor: {session.tutor}
              </Text>

              {hasConflict && (
                <View style={styles.warningBox}>
                  <Text style={styles.warningText}>
                    Schedule conflict detected. This booking overlaps
                    with another session you have booked.
                  </Text>
                </View>
              )}

              <View style={styles.divider} />

              <Text style={styles.label}>Student ID</Text>
              <Text style={styles.value}>{item.student_id}</Text>

              <Text style={styles.label}>Tutoring Topic</Text>
              <Text style={styles.value}>{item.topic}</Text>

              <Text style={styles.label}>Schedule</Text>
              <Text style={styles.value}>
                {session.day}, {formatTime(session.start_time)} -{' '}
                {formatTime(session.end_time)}
              </Text>

              <Text style={styles.label}>Location</Text>
              <Text style={styles.value}>{session.room}</Text>

              <Text style={styles.label}>Booking Date</Text>
              <Text style={styles.value}>
                {new Date(item.created_at).toLocaleString()}
              </Text>

              <Pressable
                style={[
                  styles.checkInButton,
                  (item.checked_in || checkInMutation.isPending) &&
                    styles.disabledButton,
                ]}
                disabled={
                  item.checked_in || checkInMutation.isPending
                }
                onPress={() => handleCheckIn(item)}
              >
                <Text style={styles.checkInButtonText}>
                  {item.checked_in
                    ? 'Already Checked In'
                    : checkInMutation.isPending
                      ? 'Checking Location...'
                      : 'Check In'}
                </Text>
              </Pressable>

              <Pressable
                style={[
                  styles.cancelButton,
                  cancelMutation.isPending && styles.disabledButton,
                ]}
                onPress={() => handleCancelBooking(item.id)}
                disabled={cancelMutation.isPending}
              >
                <Text style={styles.cancelButtonText}>
                  {cancelMutation.isPending
                    ? 'Please wait...'
                    : 'Cancel Booking'}
                </Text>
              </Pressable>
            </View>
          );
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#ab96be',
  },
  header: {
    backgroundColor: '#b387c4',
    paddingHorizontal: 20,
    paddingTop: 35,
    paddingBottom: 28,
    borderBottomLeftRadius: 22,
    borderBottomRightRadius: 22,
  },
  appName: {
    color: '#d3cfd6',
    fontSize: 18,
    fontWeight: '700',
  },
  heading: {
    color: '#FFFFFF',
    fontSize: 26,
    fontWeight: '800',
    marginTop: 8,
  },
  subtitle: {
    color: '#DBEAFE',
    fontSize: 13,
    marginTop: 6,
  },
  listHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 18,
    marginTop: 22,
    marginBottom: 8,
  },
  sectionTitle: {
    color: '#111827',
    fontSize: 17,
    fontWeight: '700',
  },
  count: {
    color: '#6B7280',
    fontSize: 12,
  },
  listContent: {
    paddingHorizontal: 16,
    paddingBottom: 25,
    flexGrow: 1,
  },
  bookingCard: {
    backgroundColor: '#bf93d8',
    borderRadius: 14,
    padding: 16,
    marginVertical: 8,
    borderWidth: 1,
    borderColor: '#bfb3cf',
    elevation: 2,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  category: {
    color: '#a98fb8',
    backgroundColor: '#E0F2FE',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 20,
    fontSize: 11,
    fontWeight: '700',
    overflow: 'hidden',
  },
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 20,
  },
  submittedBadge: {
    backgroundColor: '#e6e3e9',
  },
  conflictBadge: {
    backgroundColor: '#dad0df',
  },
  checkedInBadge: {
    backgroundColor: '#D1FAE5',
  },
  status: {
    fontSize: 11,
    fontWeight: '700',
  },
  submittedText: {
    color: '#b78bd4',
  },
  conflictText: {
    color: '#a587bd',
  },
  checkedInText: {
    color: '#047857',
  },
  sessionTitle: {
    color: '#e0dde2',
    fontSize: 18,
    fontWeight: '700',
  },
  subject: {
    color: '#e8cff8',
    fontSize: 13,
    marginTop: 4,
  },
  warningBox: {
    backgroundColor: '#FEF2F2',
    borderColor: '#FECACA',
    borderWidth: 1,
    borderRadius: 8,
    padding: 10,
    marginTop: 12,
  },
  warningText: {
    color: '#B91C1C',
    fontSize: 12,
    lineHeight: 18,
  },
  divider: {
    height: 1,
    backgroundColor: '#E5E7EB',
    marginVertical: 14,
  },
  label: {
    color: '#8b58a8',
    fontSize: 11,
    fontWeight: '600',
    marginTop: 10,
  },
  value: {
    color: '#4d4652',
    fontSize: 13,
    marginTop: 3,
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 35,
    marginTop: 35,
  },
  emptyTitle: {
    color: '#111827',
    fontSize: 18,
    fontWeight: '700',
  },
  emptyText: {
    color: '#ab8ac5',
    fontSize: 13,
    textAlign: 'center',
    marginTop: 8,
    lineHeight: 20,
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 25,
    backgroundColor: '#b08fbb',
  },
  infoText: {
    color: '#a695b1',
    fontSize: 13,
    textAlign: 'center',
    marginTop: 10,
  },
  errorTitle: {
    color: '#DC2626',
    fontSize: 18,
    fontWeight: '700',
  },
  retryButton: {
    backgroundColor: '#2563EB',
    paddingHorizontal: 22,
    paddingVertical: 11,
    borderRadius: 8,
    marginTop: 18,
  },
  retryText: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
  checkInButton: {
    backgroundColor: '#8f52b8',
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 18,
  },
  checkInButtonText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
  },
  cancelButton: {
    backgroundColor: '#58555c',
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 10,
  },
  cancelButtonText: {
    color: '#ede7f1',
    fontSize: 13,
    fontWeight: '700',
  },
  disabledButton: {
    opacity: 0.5,
  },
});
