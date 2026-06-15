import React, {useState} from 'react';
import Text from '../Text';
import {Reminder, removeReminder} from '../../redux/slices/reminder.slice';
import {
  Alert,
  StyleSheet,
  TouchableOpacity,
  useWindowDimensions,
  View,
} from 'react-native';
import {Swipeable} from 'react-native-gesture-handler';
import {useTranslation} from 'react-i18next';
import {useDispatch, useSelector} from 'react-redux';
import {useNavigation} from '@react-navigation/native';
import {RepeatFrequency} from '@notifee/react-native';
import Icon from '@react-native-vector-icons/material-icons';
import {selectTheme} from '../../redux/slices/app.slice';
import {colors} from '../../theme';
import ReminderModal from './ReminderModal';
import {HomeScreenNavigationProp} from '../../navigation/App';

export default function RenderReminder({reminder}: {reminder: Reminder}) {
  const [visible, setVisible] = useState(false);
  const currentTheme = useSelector(selectTheme);
  const {t} = useTranslation();
  const {width} = useWindowDimensions();
  const dispatch = useDispatch();
  const navigation = useNavigation<HomeScreenNavigationProp>();

  const isExpired =
    new Date(reminder.date) < new Date() &&
    (reminder.freq === undefined || reminder.freq === RepeatFrequency.NONE);

  const styles = StyleSheet.create({
    container: {
      height: 'auto',
      minHeight: 60,
      alignItems: 'center',
      gap: 20,
      flexDirection: 'row',
      width: width * 0.7,
      paddingLeft: 20,
      opacity: isExpired ? 0.5 : 1,
    },
    containerSwipe: {
      padding: 5,
      marginBottom: 15,
      flexDirection: 'row',
    },
    deleteAction: {
      width: width * 0.2,
      justifyContent: 'center',
      alignItems: 'center',
      height: 50,
      backgroundColor: '#d70a26',
      marginTop: 20,
    },
    editAction: {
      width: width * 0.2,
      justifyContent: 'center',
      alignItems: 'center',
      height: 50,
      backgroundColor: '#4CAF50',
      marginTop: 20,
    },
    expiredBadge: {
      backgroundColor: '#FF9800',
      borderRadius: 4,
      paddingHorizontal: 6,
      paddingVertical: 2,
      alignSelf: 'flex-start',
      marginTop: 2,
    },
  });

  const handleDelete = () => {
    dispatch(removeReminder({id: reminder.id || ''}));
  };

  const deleteListAction = () => {
    Alert.alert(t('common.attention'), t('common.removeList'), [
      {
        text: t('common.cancel'),
        onPress: () => {},
        style: 'cancel',
      },
      {
        text: t('common.delete'),
        onPress: () => handleDelete(),
      },
    ]);
  };

  const handleEdit = () => {
    navigation.navigate('AddReminder', {
      editing: true,
      id: reminder.id,
      windowTitle: t('remindersScreen.editReminder'),
    });
  };

  const renderRightActions = () => {
    return (
      <View style={{flexDirection: 'row'}}>
        <TouchableOpacity style={styles.editAction} onPress={handleEdit}>
          <Text color="#FFF" size="small" bold>
            {t('common.edit')}
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.deleteAction}
          onPress={deleteListAction}>
          <Text color="#FFF" size="small" bold>
            {t('common.delete')}
          </Text>
        </TouchableOpacity>
      </View>
    );
  };

  return (
    <>
      <ReminderModal
        itemId={reminder.id || ''}
        setVisible={setVisible}
        visible={visible}
      />
      <Swipeable
        containerStyle={styles.containerSwipe}
        renderRightActions={renderRightActions}>
        <TouchableOpacity
          onPress={() => {
            setVisible(true);
          }}>
          <View style={styles.container}>
            <Icon
              name={isExpired ? 'notifications-off' : 'notifications-active'}
              size={30}
              color={
                isExpired
                  ? colors[currentTheme].inactive
                  : colors[currentTheme].text
              }
            />
            <View>
              <Text>{reminder.title} </Text>
              <Text size="small">
                {new Date(reminder.date).toLocaleDateString()} -
                {`${new Date(reminder.date)
                  .getHours()
                  .toString()
                  .padStart(2, '0')}:${new Date(reminder.date)
                  .getMinutes()
                  .toString()
                  .padStart(2, '0')}`}
              </Text>
              {isExpired && (
                <View style={styles.expiredBadge}>
                  <Text color="#FFF" size="small" bold>
                    {t('remindersScreen.expired')}
                  </Text>
                </View>
              )}
            </View>
          </View>
        </TouchableOpacity>
      </Swipeable>
    </>
  );
}
