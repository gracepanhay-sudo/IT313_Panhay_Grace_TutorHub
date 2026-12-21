
import React, { useMemo, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  TextInput,
  StyleSheet,
  ScrollView,
  Pressable,
} from 'react-native';

import { NativeStackScreenProps } from '@react-navigation/native-stack';

import SessionCard from '../components/SessionCard';
import { sessions } from '../data/sessions';
import { RootStackParamList } from '../navigation/types';

type Props = NativeStackScreenProps<
  RootStackParamList,
  'Sessions'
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
  const [sortNearest, setSortNearest] = useState(false);

  const filteredSessions = useMemo(() => {
    const filtered = sessions.filter((session) => {
      const searchText = search.toLowerCase();

      const matchesSearch =
        session.title.toLowerCase().includes(searchText) ||
        session.subject.toLowerCase().includes(searchText) ||
        session.tutorName.toLowerCase().includes(searchText);

      const matchesCategory =
        selectedCategory === 'All' ||
        session.category === selectedCategory;

      return matchesSearch && matchesCategory;
    });

    if (sortNearest) {
      return [...filtered].sort(
        (a, b) => a.distanceM - b.distanceM
      );
    }

    return filtered;
  }, [search, selectedCategory, sortNearest]);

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

          <Pressable
            style={styles.bookingsButton}
            onPress={() => navigation.navigate('MyBookings')}
          >
            <Text style={styles.bookingsButtonText}>
              My Bookings
            </Text>
          </Pressable>
        </View>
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

        <Pressable
          style={[
            styles.sortButton,
            sortNearest && styles.activeSortButton,
          ]}
          onPress={() => setSortNearest((previous) => !previous)}
        >
          <Text
            style={[
              styles.sortButtonText,
              sortNearest && styles.activeSortButtonText,
            ]}
          >
            {sortNearest ? 'Nearest First' : 'Default Order'}
          </Text>
        </Pressable>
      </View>

      <FlatList
        data={filteredSessions}
        keyExtractor={(item) => item.id}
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
  bookingsButton: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 12,
    paddingVertical: 11,
    borderRadius: 10,
  },
  bookingsButtonText: {
    color: '#2563EB',
    fontSize: 12,
    fontWeight: '700',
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
  categoryContainer: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 8,
  },
  categoryChip: {
    backgroundColor: '#E5E7EB',
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 20,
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
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    marginTop: 12,
    marginBottom: 5,
  },
  resultCount: {
    fontSize: 12,
    color: '#6B7280',
    marginTop: 4,
  },
  sortButton: {
    backgroundColor: '#E5E7EB',
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 10,
  },
  activeSortButton: {
    backgroundColor: '#DBEAFE',
    borderWidth: 1,
    borderColor: '#93C5FD',
  },
  sortButtonText: {
    color: '#374151',
    fontSize: 11,
    fontWeight: '700',
  },
  activeSortButtonText: {
    color: '#1D4ED8',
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
