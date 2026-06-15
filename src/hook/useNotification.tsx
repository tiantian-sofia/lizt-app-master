import {
  getMessaging,
  FirebaseMessagingTypes,
} from '@react-native-firebase/messaging';
import {useEffect} from 'react';
import {Alert, Linking, Platform} from 'react-native';

const messages = getMessaging();

const APP_URL_ANDROID =
  'https://play.google.com/store/apps/details?id=com.indexceed.lizt';
const APP_URL_IOS = '';

function handleRemoteNotification(
  notification: FirebaseMessagingTypes.RemoteMessage,
) {
  if (notification.data?.type === 'update') {
    Alert.alert('Atención', 'Nueva hay una nueva actualización de la app', [
      {
        text: 'Cancelar',
        onPress: () => {},
        style: 'cancel',
      },
      {
        text: 'Actualizar',
        onPress: async () => {
          const supported = await Linking.canOpenURL(
            Platform.OS === 'android' ? APP_URL_ANDROID : APP_URL_IOS,
          );
          if (supported) {
            await Linking.openURL(
              Platform.OS === 'android' ? APP_URL_ANDROID : APP_URL_IOS,
            );
          }
        },
      },
    ]);
  }
}

messages.setBackgroundMessageHandler(async remoteMessage =>
  handleRemoteNotification(remoteMessage),
);

export function useNotification() {
  useEffect(() => {
    async function getToken() {
      await messages.registerDeviceForRemoteMessages();
      const token = await messages.getToken();
      console.log({token});
    }
    getToken();
  }, []);

  useEffect(() => {
    const unsubscribe = messages.onMessage(async remoteMessage => {
      handleRemoteNotification(remoteMessage);
    });

    return unsubscribe;
  }, []);

  useEffect(() => {
    const unsubscribe = messages.onNotificationOpenedApp(remoteMessage => {
      handleRemoteNotification(remoteMessage);
    });

    return unsubscribe;
  }, []);
}
