
import React, { useMemo, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  TextInput,
  StyleSheet,
  ScrollView,
  Pressable,
  Alert,
} from 'react-native';

import { CompositeScreenProps } from '@react-navigation/native';
import { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import { NativeStackScreenProps } from '@react-navigation/native-stack';

import SessionCard from '../components/SessionCard';
import StatusView from '../components/StatusView';
import { useSessions } from '../hooks/useSessions';
import { useAuth } from '../context/AuthContext';
import { logoutUser } from '../services/authApi';
import { TutoringSession } from '../types/tutoring';
import {
  RootStackParamList,
  MainTabParamList,
} from '../navigation/types';

type Props = CompositeScreenProps<
  BottomTabScreenProps<MainTabParamList, 'Sessions'>,
  NativeStackScreenProps<RootStackParamList, 'MainTabs'>
>;

const categories = [
  'All',
  'Programming',
  'Database',
  'Web Development',
  'Networking',
  'Design',
  'Security',
];

export default function SessionsScreen({ navigation }: Props) {
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [loggingOut, setLoggingOut] = useState(false);

  const { session } = useAuth();

  const {
    data,
    isLoading,
    error,
    refetch,
    isRefetching,
  } = useSessions();

  const handleLogout = () => {
    Alert.alert(
      'Logout',
      'Are you sure you want to logout from TutorHub?',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Logout',
          style: 'destructive',
          onPress: async () => {
            try {
              setLoggingOut(true);
              await logoutUser();
            } catch (error) {
              Alert.alert(
                'Logout Failed',
                error instanceof Error
                  ? error.message
                  : 'Something went wrong.'
              );
            } finally {
              setLoggingOut(false);
            }
          },
        },
      ]
    );
  };

  const sessions: TutoringSession[] = useMemo(() => {
    if (!data) {
      return [];
    }

    return data.map((session) => ({
      id: session.id,
      title: `${session.subject} Tutoring`,
      subject: session.subject,
      tutorName: session.tutor,
      tutorYear: 'Peer Tutor',
      description: session.description,
      day: session.day,
      startTime: session.start_time,
      endTime: session.end_time,
      location: session.room,
      category: session.category,
      distanceM: 0,
    }));
  }, [data]);

  const filteredSessions = useMemo(() => {
    const searchText = search.toLowerCase().trim();

    return sessions.filter((session) => {
      const matchesSearch =
        session.title.toLowerCase().includes(searchText) ||
        session.subject.toLowerCase().includes(searchText) ||
        session.tutorName.toLowerCase().includes(searchText);

      const matchesCategory =
        selectedCategory === 'All' ||
        session.category === selectedCategory;

      return matchesSearch && matchesCategory;
    });
  }, [sessions, search, selectedCategory]);

  if (isLoading) {
    return <StatusView loading />;
  }

  if (error && !data) {
    return (
      <StatusView
        error={error.message}
        onRetry={() => {
          void refetch();
        }}
      />
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.appName}>TutorHub</Text>

        <View style={styles.headerRow}>
          <View style={styles.headerText}>
            <Text style={styles.heading}>Find a Peer Tutor</Text>
            <Text style={styles.subtitle}>
              Learn together. Grow together.
            </Text>
          </View>

          <View style={styles.headerActions}>
            <Pressable
              style={styles.logoutButton}
              onPress={handleLogout}
              disabled={loggingOut}
            >
              <Text style={styles.logoutButtonText}>
                {loggingOut ? 'Logging out...' : 'Logout'}
              </Text>
            </Pressable>
          </View>
        </View>

        <Text style={styles.userEmail}>
          {session?.user.email}
        </Text>
      </View>

      <TextInput
        style={styles.searchInput}
        placeholder="Search subjects, tutors..."
        placeholderTextColor="#9CA3AF"
        value={search}
        onChangeText={setSearch}
      />

      <Text style={styles.sectionTitle}>Categories</Text>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.categoryScroll}
        contentContainerStyle={styles.categoryContainer}
      >
        {categories.map((category) => {
          const isSelected = selectedCategory === category;

          return (
            <Pressable
              key={category}
              onPress={() => setSelectedCategory(category)}
              style={[
                styles.categoryChip,
                isSelected && styles.selectedChip,
              ]}
            >
              <Text
                numberOfLines={1}
                style={[
                  styles.categoryText,
                  isSelected && styles.selectedCategoryText,
                ]}
              >
                {category}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>

      <View style={styles.listHeader}>
        <View>
          <Text style={styles.sectionTitle}>
            Available Sessions
          </Text>
          <Text style={styles.resultCount}>
            {filteredSessions.length} found
          </Text>
        </View>
      </View>

      <FlatList
        data={filteredSessions}
        keyExtractor={(item) => String(item.id)}
        renderItem={({ item }) => (
          <SessionCard
            session={item}
            onPress={() => {
              navigation.navigate('SessionDetails', {
                sessionId: item.id,
              });
            }}
          />
        )}
        ListEmptyComponent={
          <Text style={styles.emptyText}>
            No tutoring sessions found.
          </Text>
        }
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        refreshing={isRefetching}
        onRefresh={() => {
          void refetch();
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
    paddingTop: 55,
    paddingBottom: 25,
    borderBottomLeftRadius: 22,
    borderBottomRightRadius: 22,
  },
  appName: {
    color: '#BFDBFE',
    fontSize: 14,
    fontWeight: '700',
    marginBottom: 12,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerText: {
    flex: 1,
    marginRight: 8,
  },
  heading: {
    color: '#FFFFFF',
    fontSize: 22,
    fontWeight: '800',
  },
  subtitle: {
    color: '#DBEAFE',
    fontSize: 12,
    marginTop: 5,
  },
  headerActions: {
    alignItems: 'flex-end',
  },
  logoutButton: {
    backgroundColor: '#1D4ED8',
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#BFDBFE',
  },
  logoutButtonText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
  },
  userEmail: {
    color: '#DBEAFE',
    fontSize: 11,
    marginTop: 15,
  },
  searchInput: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: 16,
    marginTop: 18,
    marginBottom: 18,
    paddingHorizontal: 16,
    paddingVertical: 13,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    fontSize: 14,
    color: '#111827',
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: '#111827',
  },
  categoryScroll: {
    flexGrow: 0,
    height: 58,
  },
  categoryContainer: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    alignItems: 'center',
    gap: 8,
  },
  categoryChip: {
    height: 36,
    paddingHorizontal: 15,
    borderRadius: 20,
    backgroundColor: '#E5E7EB',
    justifyContent: 'center',
    alignItems: 'center',
    flexShrink: 0,
  },
  categoryText: {
    color: '#374151',
    fontSize: 12,
    fontWeight: '600',
  },
  selectedChip: {
    backgroundColor: '#2563EB',
  },
  selectedCategoryText: {
    color: '#FFFFFF',
  },
  listHeader: {
    paddingHorizontal: 16,
    marginTop: 12,
    marginBottom: 5,
  },
  resultCount: {
    fontSize: 12,
    color: '#6B7280',
    marginTop: 4,
  },
  listContent: {
    paddingTop: 8,
    paddingBottom: 25,
    flexGrow: 1,
  },
  emptyText: {
    textAlign: 'center',
    color: '#6B7280',
    marginTop: 40,
    fontSize: 14,
  },
});
