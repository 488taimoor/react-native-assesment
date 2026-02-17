import notifee, {
  AndroidImportance,
  AndroidVisibility,
  EventType,
  type Event,
} from '@notifee/react-native';
import {Platform} from 'react-native';

const CHANNEL_ID = 'incoming_calls';
const CHANNEL_NAME = 'Incoming Calls';

export async function setupNotificationChannel(): Promise<void> {
  if (Platform.OS === 'android') {
    await notifee.createChannel({
      id: CHANNEL_ID,
      name: CHANNEL_NAME,
      importance: AndroidImportance.HIGH,
      visibility: AndroidVisibility.PUBLIC,
      vibration: true,
      sound: 'default',
    });
  }
}

export async function triggerIncomingCall(
  callerName: string = 'John Doe',
): Promise<string> {
  await setupNotificationChannel();

  const notificationId = await notifee.displayNotification({
    id: 'incoming-call',
    title: 'Incoming Call',
    body: `${callerName} is calling...`,
    android: {
      channelId: CHANNEL_ID,
      importance: AndroidImportance.HIGH,
      fullScreenAction: {
        id: 'default',
        launchActivity: 'default',
      },
      ongoing: true,
      pressAction: {
        id: 'default',
        launchActivity: 'default',
      },
      actions: [
        {
          title: 'Accept',
          pressAction: {
            id: 'accept',
            launchActivity: 'default',
          },
        },
        {
          title: 'Decline',
          pressAction: {
            id: 'decline',
          },
        },
      ],
      vibrationPattern: [0, 500, 200, 500, 200, 500],
      autoCancel: false,
    },
    ios: {
      foregroundPresentationOptions: {
        alert: true,
        badge: true,
        sound: true,
        banner: true,
        list: true,
      },
      communicationInfo: {
        conversationId: 'incoming-call',
        sender: {
          id: 'caller-1',
          displayName: callerName,
        },
      },
      sound: 'default',
      interruptionLevel: 'timeSensitive',
    },
  });

  return notificationId;
}

export async function handleNotificationEvent(event: Event): Promise<void> {
  const {type, detail} = event;

  switch (type) {
    case EventType.ACTION_PRESS:
      switch (detail.pressAction?.id) {
        case 'accept':
          console.log('[Notification] Call accepted');
          if (detail.notification?.id) {
            await notifee.cancelNotification(detail.notification.id);
          }
          break;
        case 'decline':
          console.log('[Notification] Call declined');
          if (detail.notification?.id) {
            await notifee.cancelNotification(detail.notification.id);
          }
          break;
      }
      break;
    case EventType.DISMISSED:
      console.log('[Notification] Notification dismissed');
      break;
    case EventType.PRESS:
      console.log('[Notification] Notification pressed -- opening app');
      break;
  }
}
