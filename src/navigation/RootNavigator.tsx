
import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import { RootStackParamList } from './types';
import SessionsScreen from '../screens/SessionsScreen';
import SessionDetailsScreen from '../screens/SessionDetailsScreen';
import BookingScreen from '../screens/BookingScreen';
import MyBookingsScreen from '../screens/MyBookingsScreen';

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function RootNavigator() {
  return (
    <Stack.Navigator
      initialRouteName="Sessions"
      screenOptions={{
        headerShown: false,
      }}
    >
      <Stack.Screen
        name="Sessions"
        component={SessionsScreen}
      />

      <Stack.Screen
        name="SessionDetails"
        component={SessionDetailsScreen}
      />

      <Stack.Screen
        name="Booking"
        component={BookingScreen}
      />

      <Stack.Screen
        name="MyBookings"
        component={MyBookingsScreen}
      />
    </Stack.Navigator>
  );
}
