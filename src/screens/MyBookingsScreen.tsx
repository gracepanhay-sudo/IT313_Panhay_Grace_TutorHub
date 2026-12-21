
import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
} from 'react-native';

import { useBookings } from '../context/BookingContext';
import { sessions } from '../data/sessions';

export default function MyBookingsScreen() {
  const { bookings } = useBookings();

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.appName}>TutorHub</Text>
        <Text style={styles.heading}>My Bookings</Text>
        <Text style={styles.subtitle}>
          View your requested tutoring sessions.
        </Text>
      </View>

      <View style={styles.listHeader}>
        <Text style={styles.sectionTitle}>
          Your Reservations
        </Text>
        <Text style={styles.count}>
          {bookings.length} booking(s)
        </Text>
      </View>

      <FlatList
        data={[...bookings].reverse()}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyTitle}>
              No Bookings Yet
            </Text>
            <Text style={styles.emptyText}>
              Your booked tutoring sessions will appear here.
            </Text>
          </View>
        }
        renderItem={({ item }) => {
          const session = sessions.find(
            (entry) => entry.id === item.sessionId
          );

          if (!session) {
            return null;
          }

          return (
            <View style={styles.bookingCard}>
              <View style={styles.topRow}>
                <Text style={styles.category}>
                  {session.category}
                </Text>
                <Text style={styles.status}>
                  Submitted
                </Text>
              </View>

              <Text style={styles.sessionTitle}>
                {session.title}
              </Text>

              <Text style={styles.subject}>
                {session.subject}
              </Text>

              <View style={styles.divider} />

              <Text style={styles.label}>Student</Text>
              <Text style={styles.value}>
                {item.studentName}
              </Text>

              <Text style={styles.label}>Email</Text>
              <Text style={styles.value}>
                {item.studentEmail}
              </Text>

              <Text style={styles.label}>Tutor</Text>
              <Text style={styles.value}>
                {session.tutorName}
              </Text>

              <Text style={styles.label}>Schedule</Text>
              <Text style={styles.value}>
                {session.day}, {session.startTime} - {session.endTime}
              </Text>

              <Text style={styles.label}>Location</Text>
              <Text style={styles.value}>
                {session.location}
              </Text>

              <Text style={styles.label}>Booked At</Text>
              <Text style={styles.value}>
                {new Date(item.bookedAt).toLocaleString()}
              </Text>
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
    backgroundColor: '#F8FAFC',
  },
  header: {
    backgroundColor: '#2563EB',
    paddingHorizontal: 20,
    paddingTop: 35,
    paddingBottom: 28,
    borderBottomLeftRadius: 22,
    borderBottomRightRadius: 22,
  },
  appName: {
    color: '#BFDBFE',
    fontSize: 14,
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
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 16,
    marginVertical: 8,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    elevation: 2,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  category: {
    color: '#0369A1',
    backgroundColor: '#E0F2FE',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 20,
    fontSize: 11,
    fontWeight: '700',
    overflow: 'hidden',
  },
  status: {
    color: '#047857',
    fontSize: 11,
    fontWeight: '700',
  },
  sessionTitle: {
    color: '#111827',
    fontSize: 18,
    fontWeight: '700',
  },
  subject: {
    color: '#2563EB',
    fontSize: 13,
    marginTop: 4,
  },
  divider: {
    height: 1,
    backgroundColor: '#E5E7EB',
    marginVertical: 14,
  },
  label: {
    color: '#6B7280',
    fontSize: 11,
    fontWeight: '600',
    marginTop: 10,
  },
  value: {
    color: '#374151',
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
    color: '#6B7280',
    fontSize: 13,
    textAlign: 'center',
    marginTop: 8,
    lineHeight: 20,
  },
});
