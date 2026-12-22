
import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  Alert,
  Image,
  ActivityIndicator,
} from 'react-native';

import * as ImagePicker from 'expo-image-picker';
import AsyncStorage from '@react-native-async-storage/async-storage';

import { useAuth } from '../context/AuthContext';
import { logoutUser } from '../services/authApi';

const PROFILE_IMAGE_KEY = 'tutorhub_profile_picture';

export default function ProfileScreen() {
  const { session } = useAuth();

  const [loggingOut, setLoggingOut] = useState(false);
  const [profileImage, setProfileImage] = useState<string | null>(null);
  const [loadingImage, setLoadingImage] = useState(true);

  const email = session?.user.email ?? 'No email available';

  useEffect(() => {
    const loadProfileImage = async () => {
      try {
        const savedImage = await AsyncStorage.getItem(
          PROFILE_IMAGE_KEY
        );

        setProfileImage(savedImage);
      } catch {
        Alert.alert('Error', 'Unable to load profile picture.');
      } finally {
        setLoadingImage(false);
      }
    };

    void loadProfileImage();
  }, []);

  const handleChoosePicture = async () => {
    try {
      const permission =
        await ImagePicker.requestMediaLibraryPermissionsAsync();

      if (!permission.granted) {
        Alert.alert(
          'Permission Required',
          'Please allow TutorHub to access your photo library.'
        );
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });

      if (!result.canceled && result.assets.length > 0) {
        const selectedImage = result.assets[0].uri;

        await AsyncStorage.setItem(
          PROFILE_IMAGE_KEY,
          selectedImage
        );

        setProfileImage(selectedImage);
      }
    } catch {
      Alert.alert(
        'Picture Error',
        'Unable to select or save your profile picture.'
      );
    }
  };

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
        <Pressable
          style={styles.avatarContainer}
          onPress={handleChoosePicture}
          disabled={loadingImage}
        >
          {loadingImage ? (
            <ActivityIndicator color="#2563EB" />
          ) : profileImage ? (
            <Image
              source={{ uri: profileImage }}
              style={styles.avatarImage}
            />
          ) : (
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>
                {email.charAt(0).toUpperCase()}
              </Text>
            </View>
          )}

          <View style={styles.cameraButton}>
            <Text style={styles.cameraText}>✎</Text>
          </View>
        </Pressable>

        <Text style={styles.changePhotoText}>
          Tap to change profile picture
        </Text>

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

        <Pressable
          style={[
            styles.logoutButton,
            loggingOut && styles.disabledButton,
          ]}
          onPress={handleLogout}
          disabled={loggingOut}
        >
          <Text style={styles.logoutButtonText}>
            {loggingOut ? 'Logging out...' : 'Logout'}
          </Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#998faa',
  },
  header: {
    backgroundColor: '#c7a6e2',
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
    backgroundColor: '#bb90cc',
    margin: 18,
    padding: 22,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    alignItems: 'center',
    elevation: 2,
  },
  avatarContainer: {
    width: 100,
    height: 100,
    borderRadius: 50,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
    marginBottom: 8,
  },
  avatar: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: '#DBEAFE',
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarImage: {
    width: 100,
    height: 100,
    borderRadius: 50,
  },
  avatarText: {
    color: '#2563EB',
    fontSize: 36,
    fontWeight: '800',
  },
  cameraButton: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: '#2563EB',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#FFFFFF',
  },
  cameraText: {
    color: '#c7c8d4',
    fontSize: 18,
    fontWeight: '700',
  },
  changePhotoText: {
    color: '#2563EB',
    fontSize: 12,
    fontWeight: '600',
    marginBottom: 14,
  },
  profileName: {
    color: '#111827',
    fontSize: 18,
    fontWeight: '700',
  },
  profileEmail: {
    color: '#c7cbd4',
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
    color: '#d2cdd4',
    fontSize: 12,
    fontWeight: '600',
    marginBottom: 5,
  },
  value: {
    color: '#e9e0f0',
    fontSize: 14,
    fontWeight: '600',
  },
  activeStatus: {
    color: '#754396',
    fontSize: 14,
    fontWeight: '700',
  },
  logoutButton: {
    width: '100%',
    backgroundColor: '#625670',
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 8,
  },
  disabledButton: {
    opacity: 0.6,
  },
  logoutButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
  },
});
