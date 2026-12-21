
import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';

import { RootStackParamList } from '../navigation/types';
import { sessions } from '../data/sessions';

type Props = NativeStackScreenProps<
  RootStackParamList,
  'SessionDetails'
>;

export default function SessionDetailsScreen({
  route,
  navigation,
}: Props) {
  const { sessionId } = route.params;

  const session = sessions.find(
    (item) => item.id === sessionId
  );

  if (!session) {
    return (
      <View style={styles.container}>
        <Text style={styles.notFound}>
          Tutoring session not found.
        </Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Pressable onPress={() => navigation.goBack()}>
          <Text style={styles.backButton}>← Back</Text>
        </Pressable>

        <Text style={styles.category}>{session.category}</Text>
        <Text style={styles.title}>{session.title}</Text>
        <Text style={styles.subject}>{session.subject}</Text>
      </View>

      <View style={styles.content}>
        <Text style={styles.sectionTitle}>
          Session Information
        </Text>

        <View style={styles.infoCard}>
          <Text style={styles.label}>Tutor</Text>
          <Text style={styles.value}>{session.tutorName}</Text>
          <Text style={styles.year}>{session.tutorYear}</Text>

          <View style={styles.divider} />

          <Text style={styles.label}>Schedule</Text>
          <Text style={styles.value}>{session.day}</Text>
          <Text style={styles.description}>
            {session.startTime} - {session.endTime}
          </Text>

          <View style={styles.divider} />

          <Text style={styles.label}>Location</Text>
          <Text style={styles.value}>{session.location}</Text>

          <View style={styles.divider} />

          <Text style={styles.label}>Distance</Text>
          <Text style={styles.value}>
            {session.distanceM} meters away
          </Text>
        </View>

        <Text style={styles.sectionTitle}>About This Session</Text>

        <View style={styles.infoCard}>
          <Text style={styles.description}>
            {session.description}
          </Text>
        </View>

        <Pressable
          style={styles.bookButton}
          onPress={() =>
            navigation.navigate('Booking', {
              sessionId: session.id,
            })
          }
        >
          <Text style={styles.bookButtonText}>
            Book This Session
          </Text>
        </Pressable>
      </View>
    </ScrollView>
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
    paddingTop: 25,
    paddingBottom: 30,
    borderBottomLeftRadius: 22,
    borderBottomRightRadius: 22,
  },
  backButton: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '600',
    marginBottom: 25,
  },
  category: {
    color: '#BFDBFE',
    fontSize: 13,
    fontWeight: '700',
    marginBottom: 10,
  },
  title: {
    color: '#FFFFFF',
    fontSize: 25,
    fontWeight: '800',
  },
  subject: {
    color: '#DBEAFE',
    fontSize: 14,
    marginTop: 8,
  },
  content: {
    padding: 16,
    paddingBottom: 30,
  },
  sectionTitle: {
    color: '#111827',
    fontSize: 18,
    fontWeight: '700',
    marginTop: 12,
    marginBottom: 12,
  },
  infoCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 18,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    marginBottom: 12,
  },
  label: {
    color: '#6B7280',
    fontSize: 12,
    fontWeight: '600',
  },
  value: {
    color: '#111827',
    fontSize: 15,
    fontWeight: '700',
    marginTop: 5,
  },
  year: {
    color: '#6B7280',
    fontSize: 12,
    marginTop: 3,
  },
  description: {
    color: '#4B5563',
    fontSize: 14,
    lineHeight: 22,
    marginTop: 5,
  },
  divider: {
    height: 1,
    backgroundColor: '#E5E7EB',
    marginVertical: 15,
  },
  notFound: {
    textAlign: 'center',
    marginTop: 50,
    color: '#6B7280',
    fontSize: 16,
  },
  bookButton: {
    backgroundColor: '#2563EB',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 15,
  },
  bookButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
});
