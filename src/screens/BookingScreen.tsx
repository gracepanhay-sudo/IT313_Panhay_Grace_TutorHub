
import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  ScrollView,
  Pressable,
  Alert,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';

import { RootStackParamList } from '../navigation/types';
import { sessions } from '../data/sessions';
import { useBookings } from '../context/BookingContext';

type Props = NativeStackScreenProps<
  RootStackParamList,
  'Booking'
>;

export default function BookingScreen({ route, navigation }: Props) {
  const { sessionId } = route.params;
  const { bookings, addBooking } = useBookings();

  const session = sessions.find((item) => item.id === sessionId);

  const [studentName, setStudentName] = useState('');
  const [studentEmail, setStudentEmail] = useState('');

  if (!session) {
    return (
      <View style={styles.container}>
        <Text style={styles.errorText}>
          Tutoring session not found.
        </Text>
      </View>
    );
  }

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
    const existingStartMinutes =
      convertTimeToMinutes(existingStart);
    const existingEndMinutes =
      convertTimeToMinutes(existingEnd);
    const newStartMinutes =
      convertTimeToMinutes(newStart);
    const newEndMinutes =
      convertTimeToMinutes(newEnd);

    return (
      newStartMinutes < existingEndMinutes &&
      newEndMinutes > existingStartMinutes
    );
  };

  const saveBooking = (name: string, email: string) => {
    addBooking({
      id: Date.now().toString(),
      sessionId: session.id,
      studentName: name,
      studentEmail: email,
      bookedAt: new Date().toISOString(),
    });

    Alert.alert(
      'Booking Successful!',
      `Your booking for ${session.title} has been saved.`,
      [
        {
          text: 'OK',
          onPress: () => navigation.popToTop(),
        },
      ]
    );
  };

  const handleBooking = () => {
    const trimmedName = studentName.trim();
    const trimmedEmail = studentEmail.trim();

    if (!trimmedName || !trimmedEmail) {
      Alert.alert(
        'Missing Information',
        'Please complete all fields.'
      );
      return;
    }

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailPattern.test(trimmedEmail)) {
      Alert.alert(
        'Invalid Email',
        'Please enter a valid student email.'
      );
      return;
    }

    const conflictingBookings = bookings.filter((booking) => {
      const existingSession = sessions.find(
        (item) => item.id === booking.sessionId
      );

      if (!existingSession) {
        return false;
      }

      const sameStudent =
        booking.studentEmail.toLowerCase() ===
        trimmedEmail.toLowerCase();

      const sameDay =
        existingSession.day === session.day;

      const overlappingTime = hasTimeConflict(
        existingSession.startTime,
        existingSession.endTime,
        session.startTime,
        session.endTime
      );

      return sameStudent && sameDay && overlappingTime;
    });

    if (conflictingBookings.length > 0) {
      const conflictDetails = conflictingBookings
        .map((booking) => {
          const existingSession = sessions.find(
            (item) => item.id === booking.sessionId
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
            onPress: () =>
              saveBooking(trimmedName, trimmedEmail),
          },
        ]
      );

      return;
    }

    saveBooking(trimmedName, trimmedEmail);
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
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
        <Text style={styles.sessionTitle}>{session.title}</Text>
        <Text style={styles.sessionInfo}>{session.day}</Text>
        <Text style={styles.sessionInfo}>
          {session.startTime} - {session.endTime}
        </Text>
        <Text style={styles.sessionInfo}>{session.location}</Text>
        <Text style={styles.sessionInfo}>
          Tutor: {session.tutorName}
        </Text>
      </View>

      <Text style={styles.label}>Full Name</Text>
      <TextInput
        style={styles.input}
        placeholder="Enter your full name"
        value={studentName}
        onChangeText={setStudentName}
        autoCapitalize="words"
      />

      <Text style={styles.label}>Student Email</Text>
      <TextInput
        style={styles.input}
        placeholder="Enter your student email"
        value={studentEmail}
        onChangeText={setStudentEmail}
        keyboardType="email-address"
        autoCapitalize="none"
      />

      <Pressable
        style={styles.bookButton}
        onPress={handleBooking}
      >
        <Text style={styles.bookButtonText}>
          Submit Booking
        </Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  content: {
    padding: 20,
    paddingBottom: 40,
  },
  backButton: {
    color: '#2563EB',
    fontSize: 15,
    fontWeight: '600',
    marginBottom: 20,
  },
  heading: {
    fontSize: 26,
    fontWeight: '800',
    color: '#111827',
  },
  subtitle: {
    color: '#6B7280',
    fontSize: 14,
    lineHeight: 21,
    marginTop: 6,
    marginBottom: 20,
  },
  sessionCard: {
    backgroundColor: '#EFF6FF',
    borderColor: '#BFDBFE',
    borderWidth: 1,
    borderRadius: 14,
    padding: 16,
    marginBottom: 24,
  },
  cardLabel: {
    color: '#2563EB',
    fontSize: 12,
    fontWeight: '700',
    marginBottom: 8,
  },
  sessionTitle: {
    color: '#111827',
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 8,
  },
  sessionInfo: {
    color: '#4B5563',
    fontSize: 13,
    marginTop: 4,
  },
  label: {
    color: '#374151',
    fontSize: 14,
    fontWeight: '700',
    marginBottom: 8,
  },
  input: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 10,
    padding: 14,
    fontSize: 14,
    marginBottom: 18,
  },
  bookButton: {
    backgroundColor: '#2563EB',
    padding: 16,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 8,
  },
  bookButtonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  },
  errorText: {
    textAlign: 'center',
    marginTop: 50,
    color: '#DC2626',
  },
});
