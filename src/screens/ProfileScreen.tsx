import React from 'react';
import {
  View,
  Text,
  StyleSheet,
} from 'react-native';

import { useAuth } from '../context/AuthContext';

export default function ProfileScreen() {
  const { session } = useAuth();
  const email = session?.user.email ?? 'No email available';

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.appName}>TutorHub</Text>
        <Text style={styles.heading}>My Profile</Text>
        <Text style={styles.subtitle}>
          Manage your account information.
        </Text>
      </View>

      <View style={styles.profileCard}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>
            {email.charAt(0).toUpperCase()}
          </Text>
        </View>

        <Text style={styles.profileName}>TutorHub Student</Text>
        <Text style={styles.profileEmail}>{email}</Text>

        <View style={styles.divider} />

        <View style={styles.infoSection}>
          <Text style={styles.label}>Email Address</Text>
          <Text style={styles.value}>{email}</Text>
        </View>

        <View style={styles.infoSection}>
          <Text style={styles.label}>Account Status</Text>
          <Text style={styles.activeStatus}>Active</Text>
        </View>

        <View style={styles.infoSection}>
          <Text style={styles.label}>Application</Text>
          <Text style={styles.value}>TutorHub</Text>
        </View>
      </View>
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
    paddingTop: 55,
    paddingBottom: 30,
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
    marginTop: 10,
  },
  subtitle: {
    color: '#DBEAFE',
    fontSize: 13,
    marginTop: 6,
  },
  profileCard: {
    backgroundColor: '#FFFFFF',
    margin: 18,
    padding: 22,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    alignItems: 'center',
    elevation: 2,
  },
  avatar: {
    width: 85,
    height: 85,
    borderRadius: 43,
    backgroundColor: '#DBEAFE',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 14,
  },
  avatarText: {
    color: '#2563EB',
    fontSize: 32,
    fontWeight: '800',
  },
  profileName: {
    color: '#111827',
    fontSize: 18,
    fontWeight: '700',
  },
  profileEmail: {
    color: '#6B7280',
    fontSize: 13,
    marginTop: 5,
  },
  divider: {
    height: 1,
    backgroundColor: '#E5E7EB',
    width: '100%',
    marginVertical: 22,
  },
  infoSection: {
    width: '100%',
    marginBottom: 18,
  },
  label: {
    color: '#9CA3AF',
    fontSize: 12,
    fontWeight: '600',
    marginBottom: 5,
  },
  value: {
    color: '#374151',
    fontSize: 14,
    fontWeight: '600',
  },
  activeStatus: {
    color: '#059669',
    fontSize: 14,
    fontWeight: '700',
  },
});