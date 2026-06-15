import {PayloadAction, createSlice} from '@reduxjs/toolkit';
import uuid from 'react-native-uuid';
import {
  addNotification,
  removeAllNotifications,
  removeNotification,
} from '../../services/notification.service';
import {RepeatFrequency} from '@notifee/react-native';

export interface Reminder {
  id?: string;
  title: string;
  date: string;
  freq?: RepeatFrequency;
}

function isExpired(reminder: Reminder): boolean {
  const d = new Date(reminder.date);
  // A reminder is expired if its date is in the past AND it does not repeat
  return d.getTime() < Date.now() && (!reminder.freq || reminder.freq === RepeatFrequency.NONE);
}

interface InitialState {
  reminders: Reminder[];
}

const initialState: InitialState = {
  reminders: [],
};

interface SliceState {
  reminderState: {
    reminders: Reminder[];
  };
}

const reminderSlice = createSlice({
  name: 'reminderState',
  initialState,
  reducers: {
    addReminder: (
      state,
      action: PayloadAction<{item: Reminder; notificationTitle: string}>,
    ) => {
      const id = uuid.v4().toString();
      const newItem: Reminder = {
        id,
        title: action.payload.item.title,
        date: action.payload.item.date,
        freq: action.payload.item.freq,
      };
      const allItems = [...state.reminders];
      allItems.push(newItem);
      state.reminders = allItems;
      addNotification(action.payload.notificationTitle, newItem)
        .then(() => console.log('notification created'))
        .catch(e => console.log('error ', e));
    },
    removeReminder: (state, action: PayloadAction<{id: string}>) => {
      if (action.payload.id) {
        const allItems = [...state.reminders];
        const newList = allItems.filter(el => el.id !== action.payload.id);
        state.reminders = newList;
        removeNotification(action.payload.id)
          .then(() => console.log('notification removed'))
          .catch(e => console.log('error ', e));
      }
    },
    updateReminder: (
      state,
      action: PayloadAction<{id: string; item: Reminder; notificationTitle: string}>,
    ) => {
      const {id, item, notificationTitle} = action.payload;
      const idx = state.reminders.findIndex(el => el.id === id);
      if (idx !== -1) {
        const updatedReminder: Reminder = {...state.reminders[idx], ...item, id};
        state.reminders[idx] = updatedReminder;
        // Cancel old notification and schedule a new one
        removeNotification(id)
          .then(() => addNotification(notificationTitle, updatedReminder))
          .then(() => console.log('notification updated'))
          .catch(e => console.log('error updating notification', e));
      }
    },
    removeExpired: state => {
      const expiredIds = state.reminders
        .filter(isExpired)
        .map(r => r.id || '');
      state.reminders = state.reminders.filter(r => !isExpired(r));
      Promise.all(expiredIds.map(rid => removeNotification(rid)))
        .then(() => console.log('expired notifications removed'))
        .catch(e => console.log('error removing expired', e));
    },
    removeAll: state => {
      state.reminders = [];
      removeAllNotifications()
        .then(() => console.log('all removed'))
        .catch(err => console.log({err}));
    },
  },
});

export const {addReminder, removeReminder, updateReminder, removeExpired, removeAll} =
  reminderSlice.actions;

export {isExpired};

export const selectReminders = (state: SliceState) =>
  state.reminderState.reminders;

export const selectExpiredCount = (state: SliceState) =>
  state.reminderState.reminders.filter(isExpired).length;

export default reminderSlice.reducer;
