
import * as Notifications from 'expo-notifications';

export async function requestNotificationPermission() {
  const { status: existingStatus } =
    await Notifications.getPermissionsAsync();

  let finalStatus = existingStatus;

  if (existingStatus !== 'granted') {
    const { status } =
      await Notifications.requestPermissionsAsync();

    finalStatus = status;
  }

  return finalStatus === 'granted';
}

export async function scheduleSessionReminder(
  subject: string,
  sessionDate: Date
) {
  const hasPermission = await requestNotificationPermission();

  if (!hasPermission) {
    throw new Error('Notification permission was not granted.');
  }

  // Send reminder 30 minutes before the session.
  const reminderDate = new Date(
    sessionDate.getTime() - 30 * 60 * 1000
  );

  if (reminderDate.getTime() <= Date.now()) {
    return null;
  }

  return Notifications.scheduleNotificationAsync({
    content: {
      title: 'TutorHub Session Reminder',
      body: `Your ${subject} tutoring session starts in 30 minutes.`,
      sound: true,
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DATE,
      date: reminderDate,
    },
  });
}

export async function cancelSessionReminder(
  notificationId: string
) {
  await Notifications.cancelScheduledNotificationAsync(
    notificationId
  );
}
