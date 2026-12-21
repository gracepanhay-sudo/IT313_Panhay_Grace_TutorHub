
import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
} from 'react-native';

import { TutoringSession } from '../types/tutoring';

type SessionCardProps = {
  session: TutoringSession;
  onPress: () => void;
};

export default function SessionCard({
  session,
  onPress,
}: SessionCardProps) {
  return (
    <Pressable
      style={({ pressed }) => [
        styles.card,
        pressed && styles.cardPressed,
      ]}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`View details for ${session.title}`}
    >
      <View style={styles.topRow}>
        <Text style={styles.category}>
          {session.category}
        </Text>

        <Text style={styles.distance}>
          {session.distanceM} m away
        </Text>
      </View>

      <Text style={styles.title}>
        {session.title}
      </Text>

      <Text style={styles.subject}>
        {session.subject}
      </Text>

      <View style={styles.divider} />

      <Text style={styles.tutor}>
        Tutor: {session.tutorName}
      </Text>

      <Text style={styles.year}>
        {session.tutorYear}
      </Text>

      <View style={styles.details}>
        <Text style={styles.detailText}>
          📅 {session.day}
        </Text>

        <Text style={styles.detailText}>
          🕒 {session.startTime} - {session.endTime}
        </Text>
      </View>

      <Text style={styles.location}>
        📍 {session.location}
      </Text>

      <Text
        style={styles.description}
        numberOfLines={2}
      >
        {session.description}
      </Text>

      <View style={styles.buttonContainer}>
        <Text style={styles.viewDetails}>
          View Details →
        </Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#FFFFFF',
    padding: 16,
    marginHorizontal: 16,
    marginVertical: 8,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    elevation: 3,
    shadowColor: '#000000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.08,
    shadowRadius: 4,
  },
  cardPressed: {
    opacity: 0.85,
    transform: [{ scale: 0.99 }],
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  category: {
    backgroundColor: '#E0F2FE',
    color: '#0369A1',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 20,
    fontSize: 11,
    fontWeight: '700',
    overflow: 'hidden',
  },
  distance: {
    color: '#6B7280',
    fontSize: 12,
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 4,
  },
  subject: {
    fontSize: 13,
    color: '#2563EB',
    fontWeight: '600',
  },
  divider: {
    height: 1,
    backgroundColor: '#E5E7EB',
    marginVertical: 12,
  },
  tutor: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
  },
  year: {
    fontSize: 12,
    color: '#6B7280',
    marginTop: 3,
  },
  details: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: 12,
    gap: 12,
  },
  detailText: {
    fontSize: 12,
    color: '#4B5563',
  },
  location: {
    fontSize: 12,
    color: '#4B5563',
    marginTop: 10,
  },
  description: {
    fontSize: 13,
    color: '#6B7280',
    marginTop: 10,
    lineHeight: 19,
  },
  buttonContainer: {
    alignItems: 'flex-end',
    marginTop: 12,
  },
  viewDetails: {
    color: '#2563EB',
    fontSize: 13,
    fontWeight: '700',
  },
});
