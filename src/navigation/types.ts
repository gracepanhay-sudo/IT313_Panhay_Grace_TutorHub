
export type RootStackParamList = {
  Login: undefined;
  Register: undefined;
  MainTabs: undefined;
  SessionDetails: { sessionId: number };
  Booking: { sessionId: number };
};

export type MainTabParamList = {
  Sessions: undefined;
  MyBookings: undefined;
  Profile: undefined;
};
