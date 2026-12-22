
import React from 'react';
import {
  createNativeStackNavigator,
} from '@react-navigation/native-stack';

import {
  View,
  ActivityIndicator,
  StyleSheet,
} from 'react-native';

import { RootStackParamList } from './types';
import { useAuth } from '../context/AuthContext';

import LoginScreen from '../screens/auth/LoginScreen';
import RegisterScreen from '../screens/auth/RegisterScreen';

import MainTabNavigator from './MainTabNavigator';
import SessionDetailsScreen from '../screens/SessionDetailsScreen';
import BookingScreen from '../screens/BookingScreen';

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function RootNavigator() {
  const { session, loading } = useAuth();

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#2563EB" />
      </View>
    );
  }

  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      {!session ? (
        <>
          <Stack.Screen name="Login" component={LoginScreen} />
          <Stack.Screen name="Register" component={RegisterScreen} />
        </>
      ) : (
        <>
          <Stack.Screen
            name="MainTabs"
            component={MainTabNavigator}
          />
          <Stack.Screen
            name="SessionDetails"
            component={SessionDetailsScreen}
          />
          <Stack.Screen
            name="Booking"
            component={BookingScreen}
          />
        </>
      )}
    </Stack.Navigator>
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
  },
});
