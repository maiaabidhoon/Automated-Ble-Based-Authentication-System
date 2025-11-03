import notifee, { AndroidImportance, AndroidVisibility, EventType } from '@notifee/react-native';

export const NOTIFICATION_CHANNELS = {
  DEFAULT: {
    id: 'default_channel',
    name: 'Default Notifications',
    importance: AndroidImportance.HIGH,
    visibility: AndroidVisibility.PUBLIC,
    sound: 'default',
    vibration: true,
  },
  IMPORTANT: {
    id: 'important_channel',
    name: 'Important Notifications',
    importance: AndroidImportance.HIGH,
    visibility: AndroidVisibility.PUBLIC,
    sound: 'default',
    vibration: true,
  },
  REMINDERS: {
    id: 'reminder_channel',
    name: 'Reminder Notifications',
    importance: AndroidImportance.DEFAULT,
    visibility: AndroidVisibility.PUBLIC,
    sound: 'default',
    vibration: true,
  },
};

export const initializeNotificationChannels = async () => {
  try {
    const channelPromises = Object.values(NOTIFICATION_CHANNELS).map(channel =>
      notifee.createChannel({
        id: channel.id,
        name: channel.name,
        importance: channel.importance,
        visibility: channel.visibility,
        sound: channel.sound,
        vibration: channel.vibration,
      })
    );
    await Promise.all(channelPromises);
    // console.log('Notification channels initialized successfully');
  } catch (error) {
    console.error('Error initializing notification channels:', error);
  }
};

export const requestNotificationPermissions = async () => {
  try {
    const settings = await notifee.requestPermission();
    return settings.authorizationStatus === 1;
  } catch (error) {
    console.error('Error requesting notification permissions:', error);
    return false;
  }
};

export const showNotification = async ({
  title,
  body,
  channelId = NOTIFICATION_CHANNELS.DEFAULT.id,
  data = {},
  smallIcon = 'notification',
  onPressAction = { id: 'default' },
}) => {
  try {
    const channelExists = await notifee.isChannelCreated(channelId);
    if (!channelExists) {
      await notifee.createChannel({
        id: channelId,
        name: NOTIFICATION_CHANNELS[channelId]?.name || 'Default Channel',
        importance: AndroidImportance.HIGH,
        visibility: AndroidVisibility.PUBLIC,
        sound: 'default',
        vibration: true,
      });
    }

    await notifee.displayNotification({
      id: `notification_${Date.now()}`,
      title,
      body,
      data,
      android: {
        channelId,
        smallIcon,
        pressAction: onPressAction,
        importance: AndroidImportance.HIGH,
        visibility: AndroidVisibility.PUBLIC,
        autoCancel: true,
      },
      ios: {
        sound: 'default',
        foregroundPresentationOptions: {
          badge: true,
          sound: true,
          banner: true,
          list: true,
        },
      },
    });
    // console.log('Notification displayed successfully');
  } catch (error) {
    console.error('Error displaying notification:', error);
  }
};

export const setupNotificationHandlers = () => {
  notifee.onForegroundEvent(({ type, detail }) => {
    switch (type) {
      case EventType.PRESS:
        console.log('Notification pressed:', detail.notification);
        break;
      case EventType.DISMISSED:
        console.log('Notification dismissed:', detail.notification);
        break;
      default:
        break;
    }
  });

  notifee.onBackgroundEvent(async ({ type, detail }) => {
    if (type === EventType.PRESS) {
      // console.log('Background notification pressed:', detail.notification);
      await notifee.cancelNotification(detail.notification.id);
    }
  });
};

export const clearAllNotifications = async () => {
  try {
    await notifee.cancelAllNotifications();
    await notifee.setBadgeCount(0);
  } catch (error) {
    console.error('Error clearing notifications:', error);
  }
};