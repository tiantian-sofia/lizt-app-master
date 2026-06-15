import * as React from 'react';
import {Alert, Linking, Platform, StyleSheet, View} from 'react-native';
import Icon from '@react-native-vector-icons/material-icons';
import {useDispatch, useSelector} from 'react-redux';
import RNFS from 'react-native-fs';
import Share from 'react-native-share';
import {pick, types} from 'react-native-document-picker';
import Container from '../../components/Container';
import Text from '../../components/Text';
import Button from '../../components/Button';
import {selectTheme, setTheme} from '../../redux/slices/app.slice';
import {selectList, importLists} from '../../redux/slices/list.slice';
import {
  selectReminders,
  importReminders,
} from '../../redux/slices/reminder.slice';
import {colors} from '../../theme';
import {useTranslation} from 'react-i18next';

const BACKUP_VERSION = 1;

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
      const data = {
        version: BACKUP_VERSION,
        exportedAt: new Date().toISOString(),
        lists,
        reminders,
      };
      const json = JSON.stringify(data, null, 2);
      const fileName = `lizt-backup-${new Date().toISOString().split('T')[0]}.json`;
      const filePath = `${RNFS.CachesDirectoryPath}/${fileName}`;

      await RNFS.writeFile(filePath, json, 'utf8');

      await Share.open({
        url: Platform.OS === 'android' ? `file://${filePath}` : filePath,
        type: 'application/json',
        filename: fileName,
      });
    } catch (error: any) {
      if (error?.message !== 'User did not share') {
        Alert.alert(t('common.attention'), t('settingScreen.exportError'));
      }
    }
  };

  const handleImport = async () => {
    try {
      const [result] = await pick({
        type: [types.json, types.allFiles],
      });

      if (!result?.uri) {
        return;
      }

      const filePath =
        Platform.OS === 'ios'
          ? decodeURIComponent(result.uri.replace('file://', ''))
          : result.uri;

      const content = await RNFS.readFile(filePath, 'utf8');
      const data = JSON.parse(content);

      if (!data.version || !Array.isArray(data.lists) || !Array.isArray(data.reminders)) {
        Alert.alert(t('common.attention'), t('settingScreen.importInvalidFile'));
        return;
      }

      Alert.alert(
        t('settingScreen.importConfirmTitle'),
        t('settingScreen.importConfirmMessage'),
        [
          {text: t('common.cancel'), style: 'cancel'},
          {
            text: t('settingScreen.confirm'),
            style: 'destructive',
            onPress: () => {
              dispatch(importLists({lists: data.lists}));
              dispatch(importReminders({reminders: data.reminders}));
              Alert.alert(t('common.attention'), t('settingScreen.importSuccess'));
            },
          },
        ],
      );
    } catch (error: any) {
      if (!error?.message?.includes('cancel')) {
        Alert.alert(t('common.attention'), t('settingScreen.importError'));
      }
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
        <Button transparent testID="themeButton" onPress={changeLanguage}>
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
        <Button transparent testID="exportButton" onPress={handleExport}>
          <View style={styles.buttonContainer}>
            <Icon
              name="file-upload"
              size={20}
              color={colors[currentTheme].transparent}
            />
            <Text
              color={colors[currentTheme].transparent}
              testID="exportText"
              buttonText>
              {t('settingScreen.exportData')}
            </Text>
          </View>
        </Button>
        <Button transparent testID="importButton" onPress={handleImport}>
          <View style={styles.buttonContainer}>
            <Icon
              name="file-download"
              size={20}
              color={colors[currentTheme].transparent}
            />
            <Text
              color={colors[currentTheme].transparent}
              testID="importText"
              buttonText>
              {t('settingScreen.importData')}
            </Text>
          </View>
        </Button>
        <Button testID="themeButton" onPress={sendMail}>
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
