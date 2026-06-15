import * as React from 'react';
import {Alert, Linking, Platform, Share, StyleSheet, View} from 'react-native';
import Icon from '@react-native-vector-icons/material-icons';
import {useDispatch, useSelector} from 'react-redux';
import RNFS from 'react-native-fs';
import {pick} from '@react-native-documents/picker';
import Container from '../../components/Container';
import Text from '../../components/Text';
import Button from '../../components/Button';
import {selectTheme, setTheme} from '../../redux/slices/app.slice';
import {selectList, setAllLists} from '../../redux/slices/list.slice';
import {
  selectReminders,
  setAllReminders,
  Reminder,
} from '../../redux/slices/reminder.slice';
import {addNotification} from '../../services/notification.service';
import {colors} from '../../theme';
import {useTranslation} from 'react-i18next';

export default function SettingScreen() {
  const {i18n, t} = useTranslation();
  const currentTheme = useSelector(selectTheme);
  const lists = useSelector(selectList);
  const reminders = useSelector(selectReminders);
  const dispatch = useDispatch();

  const ChangeTheme = () => {
    if (currentTheme === 'light') {
      dispatch(setTheme('dark'));
    } else {
      dispatch(setTheme('light'));
    }
  };

  const changeLanguage = () => {
    const current = i18n.language;
    if (current === 'es') {
      i18n.changeLanguage('en');
    } else {
      i18n.changeLanguage('es');
    }
  };

  const sendMail = () => {
    Linking.openURL('mailto:rodrigomendezdev@gmail.com');
  };

  const handleExport = async () => {
    try {
      const backupData = {
        version: 1,
        exportDate: new Date().toISOString(),
        lists: lists,
        reminders: reminders,
      };
      const jsonStr = JSON.stringify(backupData, null, 2);
      const fileName = `lizt-backup-${new Date().toISOString().slice(0, 10)}.json`;
      const filePath = `${RNFS.TemporaryDirectoryPath}/${fileName}`;

      await RNFS.writeFile(filePath, jsonStr, 'utf8');

      if (Platform.OS === 'ios') {
        await Share.share({url: filePath});
      } else {
        await Share.share({message: filePath});
      }
    } catch (error: any) {
      // User cancelled the share dialog — not a real error
      if (error?.message?.includes('User did not share')) {
        return;
      }
      Alert.alert(t('settingScreen.exportError'));
    }
  };

  const handleImport = async () => {
    try {
      const results = await pick({
        type: ['public.json', 'application/json'],
        allowMultiSelection: false,
      });

      if (!results || results.length === 0) {
        return;
      }

      const fileUri = results[0].uri;
      const fileContent = await RNFS.readFile(fileUri, 'utf8');
      const parsed = JSON.parse(fileContent);

      // Validate structure
      if (!Array.isArray(parsed.lists) || !Array.isArray(parsed.reminders)) {
        Alert.alert(t('settingScreen.importError'));
        return;
      }

      Alert.alert(
        t('settingScreen.importWarningTitle'),
        t('settingScreen.importWarning'),
        [
          {text: t('common.cancel'), style: 'cancel'},
          {
            text: t('settingScreen.continue'),
            style: 'destructive',
            onPress: () => {
              // Restore lists
              dispatch(setAllLists(parsed.lists));

              // Restore reminders and re-schedule notifications
              const importedReminders: Reminder[] = parsed.reminders;
              dispatch(setAllReminders(importedReminders));
              importedReminders.forEach((reminder: Reminder) => {
                addNotification(
                  `${t('addReminderScreen.notificationTitle')} ${reminder.title}`,
                  reminder,
                ).catch(e => console.log('notification restore error', e));
              });

              Alert.alert(t('settingScreen.importSuccess'));
            },
          },
        ],
      );
    } catch (error: any) {
      // User cancelled the picker — not a real error
      if (error?.code === 'OPERATION_CANCELED') {
        return;
      }
      Alert.alert(t('settingScreen.importError'));
    }
  };

  const styles = StyleSheet.create({
    container: {
      alignItems: 'center',
      marginTop: 20,
    },
    buttonContainer: {
      justifyContent: 'center',
      alignItems: 'center',
      flexDirection: 'row',
      gap: 10,
    },
  });
  return (
    <Container>
      <View style={styles.container}>
        <Button transparent testID="themeButton" onPress={ChangeTheme}>
          <View style={styles.buttonContainer}>
            <Icon
              name="dark-mode"
              size={20}
              color={colors[currentTheme].transparent}
            />
            <Text
              color={colors[currentTheme].transparent}
              testID="darkText"
              buttonText>
              {currentTheme === 'light'
                ? t('settingScreen.darkMode')
                : t('settingScreen.lightMode')}
            </Text>
          </View>
        </Button>
        <Button transparent testID="langButton" onPress={changeLanguage}>
          <View style={styles.buttonContainer}>
            <Icon
              name="language"
              size={20}
              color={colors[currentTheme].transparent}
            />
            <Text
              color={colors[currentTheme].transparent}
              testID="darkText"
              buttonText>
              {t('settingScreen.switchSpanish')}
            </Text>
          </View>
        </Button>
        <Button testID="exportButton" onPress={handleExport}>
          <View style={styles.buttonContainer}>
            <Icon
              name="file-upload"
              size={20}
              color={colors[currentTheme].buttonText}
            />
            <Text
              color={colors[currentTheme].buttonText}
              testID="exportText"
              buttonText>
              {t('settingScreen.exportData')}
            </Text>
          </View>
        </Button>
        <Button testID="importButton" onPress={handleImport}>
          <View style={styles.buttonContainer}>
            <Icon
              name="file-download"
              size={20}
              color={colors[currentTheme].buttonText}
            />
            <Text
              color={colors[currentTheme].buttonText}
              testID="importText"
              buttonText>
              {t('settingScreen.importData')}
            </Text>
          </View>
        </Button>
        <Button testID="bugButton" onPress={sendMail}>
          <View style={styles.buttonContainer}>
            <Icon
              name="bug-report"
              size={20}
              color={colors[currentTheme].buttonText}
            />
            <Text
              color={colors[currentTheme].buttonText}
              testID="darkText"
              buttonText>
              {t('settingScreen.bugReport')}
            </Text>
          </View>
        </Button>
      </View>
    </Container>
  );
}
