
import React, { useMemo, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  ScrollView,
  Pressable,
  Alert,
  ActivityIndicator,
} from 'react-native';

import { NativeStackScreenProps } from '@react-navigation/native-stack';

import { RootStackParamList } from '../navigation/types';
import { useSessions } from '../hooks/useSessions';
import {
  useBookings,
  useBookSession,
} from '../hooks/useBookings';
import { TutoringSession } from '../types/tutoring';
import { scheduleSessionReminder } from '../services/notificationService';

type Props = NativeStackScreenProps<
  RootStackParamList,
  'Booking'
>;

function getSessionDate(
  day: string,
  startTime: string
): Date | null {
  const weekdays: Record<string, number> = {
    sun: 0,
    mon: 1,
    tue: 2,
    wed: 3,
    thu: 4,
    fri: 5,
    sat: 6,
  };

  const weekday = weekdays[day.trim().toLowerCase().slice(0, 3)];

  if (weekday === undefined) return null;

  const timeMatch = startTime.match(/^(\d{1,2}):(\d{2})/);

  if (!timeMatch) return null;

  const hours = Number(timeMatch[1]);
  const minutes = Number(timeMatch[2]);

  if (hours > 23 || minutes > 59) return null;

  const sessionDate = new Date();
  const difference =
    (weekday - sessionDate.getDay() + 7) % 7;

  sessionDate.setDate(sessionDate.getDate() + difference);
  sessionDate.setHours(hours, minutes, 0, 0);

  if (sessionDate.getTime() <= Date.now()) {
    sessionDate.setDate(sessionDate.getDate() + 7);
  }

  return sessionDate;
}

export default function BookingScreen({
  route,
  navigation,
}: Props) {
  const { sessionId } = route.params;

  const [studentId, setStudentId] = useState('');
  const [topic, setTopic] = useState('');
  const [studentIdError, setStudentIdError] = useState('');
  const [topicError, setTopicError] = useState('');

  const sessionsQuery = useSessions();
  const bookingsQuery = useBookings();
  const bookingMutation = useBookSession();

  const sessions: TutoringSession[] = useMemo(() => {
    return (sessionsQuery.data ?? []).map((item) => ({
      id: item.id,
      title: `${item.subject} Tutoring`,
      subject: item.subject,
      tutorName: item.tutor,
      tutorYear: 'Peer Tutor',
      description: item.description,
      day: item.day,
      startTime: item.start_time,
      endTime: item.end_time,
      location: item.room,
      category: item.category,
      distanceM: 0,
    }));
  }, [sessionsQuery.data]);

  const session = sessions.find(
    (item) => item.id === sessionId
  );

  const convertTimeToMinutes = (time: string) => {
    const [hours, minutes] = time.split(':').map(Number);
    return hours * 60 + minutes;
  };

  const hasTimeConflict = (
    existingStart: string,
    existingEnd: string,
    newStart: string,
    newEnd: string
  ) => {
    return (
      convertTimeToMinutes(newStart) <
        convertTimeToMinutes(existingEnd) &&
      convertTimeToMinutes(newEnd) >
        convertTimeToMinutes(existingStart)
    );
  };

  const saveBooking = async () => {
    if (!session) return;

    try {
      await bookingMutation.mutateAsync({
        session_id: session.id,
        student_id: studentId.trim(),
        topic: topic.trim(),
      });

      let reminderMessage = '';

      try {
        const sessionDate = getSessionDate(
          session.day,
          session.startTime
        );

        if (sessionDate) {
          const notificationId = await scheduleSessionReminder(
            session.subject,
            sessionDate
          );

          reminderMessage = notificationId
            ? '\n\nA reminder has been scheduled 30 minutes before your session.'
            : '\n\nNo reminder was scheduled because the session is too near or has already started.';
        } else {
          reminderMessage =
            '\n\nReminder unavailable: invalid session date or time.';
        }
      } catch {
        reminderMessage =
          '\n\nBooking saved, but notification permission was not granted or the reminder could not be scheduled.';
      }

      Alert.alert(
        'Booking Successful!',
        `Your booking for ${session.title} has been saved.${reminderMessage}`,
        [
          {
            text: 'OK',
            onPress: () => navigation.popToTop(),
          },
        ]
      );
    } catch (error) {
      Alert.alert(
        'Booking Failed',
        error instanceof Error
          ? error.message
          : 'Unable to save your booking. Please try again.'
      );
    }
  };

  const handleBooking = () => {
    const trimmedStudentId = studentId.trim();
    const trimmedTopic = topic.trim();

    let hasError = false;

    if (!/^\d{10}$/.test(trimmedStudentId)) {
      setStudentIdError(
        'Student ID must contain exactly 10 digits.'
      );
      hasError = true;
    } else {
      setStudentIdError('');
    }

    if (trimmedTopic.length < 5) {
      setTopicError(
        'Topic must contain at least 5 characters.'
      );
      hasError = true;
    } else {
      setTopicError('');
    }

    if (hasError || !session) return;

    const bookings = bookingsQuery.data ?? [];

    const conflictingBookings = bookings.filter((booking) => {
      const existingSession = sessions.find(
        (item) => item.id === booking.session_id
      );

      if (!existingSession) return false;

      return (
        existingSession.day === session.day &&
        hasTimeConflict(
          existingSession.startTime,
          existingSession.endTime,
          session.startTime,
          session.endTime
        )
      );
    });

    if (conflictingBookings.length > 0) {
      const conflictDetails = conflictingBookings
        .map((booking) => {
          const existingSession = sessions.find(
            (item) => item.id === booking.session_id
          );

          return existingSession
            ? `${existingSession.title} (${existingSession.startTime} - ${existingSession.endTime})`
            : '';
        })
        .filter(Boolean)
        .join('\n');

      Alert.alert(
        'Schedule Conflict Detected!',
        `You already have a booking that overlaps with this session.\n\nExisting Booking:\n${conflictDetails}\n\nNew Session:\n${session.title} (${session.startTime} - ${session.endTime})\n\nDo you still want to book this session?`,
        [
          {
            text: 'Cancel',
            style: 'cancel',
          },
          {
            text: 'Book Anyway',
            onPress: () => {
              void saveBooking();
            },
          },
        ]
      );

      return;
    }

    void saveBooking();
  };

  if (sessionsQuery.isLoading || bookingsQuery.isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#2563EB" />
        <Text style={styles.loadingText}>
          Loading booking information...
        </Text>
      </View>
    );
  }

  if (sessionsQuery.error || bookingsQuery.error) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.errorText}>
          Unable to load booking information.
        </Text>

        <Pressable
          style={styles.bookButton}
          onPress={() => {
            void sessionsQuery.refetch();
            void bookingsQuery.refetch();
          }}
        >
          <Text style={styles.bookButtonText}>
            Try Again
          </Text>
        </Pressable>
      </View>
    );
  }

  if (!session) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.errorText}>
          Tutoring session not found.
        </Text>
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
    >
      <Pressable onPress={() => navigation.goBack()}>
        <Text style={styles.backButton}>← Back</Text>
      </Pressable>

      <Text style={styles.heading}>Book a Session</Text>

      <Text style={styles.subtitle}>
        Complete your information to request a tutoring session.
      </Text>

      <View style={styles.sessionCard}>
        <Text style={styles.cardLabel}>Selected Session</Text>

        <Text style={styles.sessionTitle}>
          {session.title}
        </Text>

        <Text style={styles.sessionInfo}>
          {session.day}
        </Text>

        <Text style={styles.sessionInfo}>
          {session.startTime} - {session.endTime}
        </Text>

        <Text style={styles.sessionInfo}>
          {session.location}
        </Text>

        <Text style={styles.sessionInfo}>
          Tutor: {session.tutorName}
        </Text>
      </View>

      <Text style={styles.label}>Student ID</Text>

      <TextInput
        style={[
          styles.input,
          studentIdError ? styles.inputError : null,
        ]}
        placeholder="Enter your 10-digit student ID"
        value={studentId}
        onChangeText={(value) => {
          setStudentId(value.replace(/\D/g, '').slice(0, 10));
          setStudentIdError('');
        }}
        keyboardType="number-pad"
        maxLength={10}
      />

      {studentIdError ? (
        <Text style={styles.errorMessage}>
          {studentIdError}
        </Text>
      ) : null}

      <Text style={styles.label}>Topic to Learn</Text>

      <TextInput
        style={[
          styles.input,
          styles.topicInput,
          topicError ? styles.inputError : null,
        ]}
        placeholder="What topic do you need help with?"
        value={topic}
        onChangeText={(value) => {
          setTopic(value);
          setTopicError('');
        }}
        multiline
        textAlignVertical="top"
      />

      {topicError ? (
        <Text style={styles.errorMessage}>
          {topicError}
        </Text>
      ) : null}

      <Pressable
        style={[
          styles.bookButton,
          bookingMutation.isPending && styles.disabledButton,
        ]}
        onPress={handleBooking}
        disabled={bookingMutation.isPending}
      >
        <Text style={styles.bookButtonText}>
          {bookingMutation.isPending
            ? 'Submitting...'
            : 'Submit Booking'}
        </Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#cdbadd',
  },
  content: {
    padding: 20,
    paddingBottom: 40,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
    backgroundColor: '#c8b5d8',
  },
  loadingText: {
    marginTop: 12,
    color: '#ebe2f1',
  },
  backButton: {
    color: '#7f64a1',
    fontSize: 15,
    fontWeight: '600',
    marginBottom: 20,
  },
  heading: {
    fontSize: 26,
    fontWeight: '800',
    color: '#6b5e7c',
  },
  subtitle: {
    color: '#6b4485',
    fontSize: 14,
    lineHeight: 21,
    marginTop: 6,
    marginBottom: 20,
  },
  sessionCard: {
    backgroundColor: '#ecd9f7',
    borderColor: '#d1a1f8',
    borderWidth: 1,
    borderRadius: 14,
    padding: 16,
    marginBottom: 24,
  },
  cardLabel: {
    color: '#875f99',
    fontSize: 12,
    fontWeight: '700',
    marginBottom: 8,
  },
  sessionTitle: {
    color: '#7d51a1',
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 8,
  },
  sessionInfo: {
    color: '#733d92',
    fontSize: 13,
    marginTop: 4,
  },
  label: {
    color: '#67427c',
    fontSize: 14,
    fontWeight: '700',
    marginBottom: 8,
  },
  input: {
    backgroundColor: '#ebd8fc',
    borderWidth: 1,
    borderColor: '#d699ee',
    borderRadius: 10,
    padding: 14,
    fontSize: 14,
    marginBottom: 8,
    color: '#9351b9',
  },
  topicInput: {
    minHeight: 100,
  },
  inputError: {
    borderColor: '#9e66c4',
  },
  errorMessage: {
    color: '#9763c2',
    fontSize: 12,
    marginBottom: 14,
  },
  bookButton: {
    backgroundColor: '#9b72bd',
    padding: 16,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 18,
  },
  disabledButton: {
    opacity: 0.6,
  },
  bookButtonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  },
  errorText: {
    textAlign: 'center',
    marginTop: 20,
    color: '#82499c',
  },
});
