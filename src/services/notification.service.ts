import notifee, {
  AndroidImportance,
  TimestampTrigger,
  TriggerType,
} from '@notifee/react-native';
import {Reminder} from '../redux/slices/reminder.slice';

const REMINDER_CHANNEL_ID = 'reminders';

async function ensureReminderChannel() {
  await notifee.createChannel({
    id: REMINDER_CHANNEL_ID,
    name: 'Reminders',
    importance: AndroidImportance.HIGH,
  });
}

export async function addNotification(
  notificationTitle: string,
  reminder: Reminder,
) {
  const rmid = reminder.id || '';
  await notifee.requestPermission({
    criticalAlert: true,
  });
  const triggerDate = new Date(reminder.date);

  const trigger: TimestampTrigger = {
    type: TriggerType.TIMESTAMP,
    repeatFrequency: reminder.freq,
    timestamp: triggerDate.getTime(),
  };

  await ensureReminderChannel();

  await notifee.createTriggerNotification(
    {
      id: rmid,
      title: notificationTitle,
      body: reminder.title,
      data: {
        reminderId: rmid,
      },
      android: {
        smallIcon: 'ic_notification',
        channelId: REMINDER_CHANNEL_ID,
        importance: AndroidImportance.HIGH,
        pressAction: {
          id: 'default',
          launchActivity: 'default',
        },
      },
      ios: {
        critical: true,
        interruptionLevel: 'critical',
      },
    },
    trigger,
  );
}
export async function removeNotification(reminderId: string) {
  await notifee.cancelNotification(reminderId);
}

export async function removeAllNotifications() {
  await notifee.cancelAllNotifications();
}
