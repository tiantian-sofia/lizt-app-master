import {
  getMessaging,
  FirebaseMessagingTypes,
} from '@react-native-firebase/messaging';
import {useEffect} from 'react';
import {Alert, Linking, Platform} from 'react-native';
import {useTranslation} from 'react-i18next';

const messages = getMessaging();

const APP_URL_ANDROID =
  'https://play.google.com/store/apps/details?id=com.indexceed.lizt';
// TODO: replace with actual App Store URL once the app is published
const APP_URL_IOS = 'https://apps.apple.com/app/lizt';

export function useNotification() {
  const {t} = useTranslation();

  const showUpdateModal = () => {
    Alert.alert(t('common.attention'), t('common.updateMessage'), [
      {
        text: t('common.cancel'),
        onPress: () => {},
        style: 'cancel',
      },
      {
        text: t('common.update'),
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
  };

  const handlenotification = (
    notification: FirebaseMessagingTypes.RemoteMessage,
  ) => {
    if (notification.data?.type === 'update') {
      showUpdateModal();
    }
  };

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
      handlenotification(remoteMessage);
    });

    return unsubscribe;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const unsubscribe = messages.onNotificationOpenedApp(remoteMessage => {
      handlenotification(remoteMessage);
    });

    return unsubscribe;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    messages.setBackgroundMessageHandler(async remoteMessage =>
      handlenotification(remoteMessage),
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
}
