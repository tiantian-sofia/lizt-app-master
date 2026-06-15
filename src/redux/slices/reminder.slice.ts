import {PayloadAction, createSlice, Dispatch} from '@reduxjs/toolkit';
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
    addReminderAction: (state, action: PayloadAction<Reminder>) => {
      state.reminders.push(action.payload);
    },
    removeReminderAction: (state, action: PayloadAction<{id: string}>) => {
      state.reminders = state.reminders.filter(
        el => el.id !== action.payload.id,
      );
    },
    updateReminder: () => {
      // TODO
    },
    removeAllAction: state => {
      state.reminders = [];
    },
  },
});

export const addReminder =
  (payload: {item: Reminder; notificationTitle: string}) =>
  async (dispatch: Dispatch) => {
    const id = uuid.v4().toString();
    const newItem: Reminder = {
      id,
      title: payload.item.title,
      date: payload.item.date,
      freq: payload.item.freq,
    };
    dispatch(reminderSlice.actions.addReminderAction(newItem));
    try {
      await addNotification(payload.notificationTitle, newItem);
    } catch (e) {
      console.log('error ', e);
    }
  };

export const removeReminder =
  (payload: {id: string}) => async (dispatch: Dispatch) => {
    if (payload.id) {
      dispatch(reminderSlice.actions.removeReminderAction(payload));
      try {
        await removeNotification(payload.id);
      } catch (e) {
        console.log('error ', e);
      }
    }
  };

export const removeAll = () => async (dispatch: Dispatch) => {
  dispatch(reminderSlice.actions.removeAllAction());
  try {
    await removeAllNotifications();
  } catch (e) {
    console.log('error ', e);
  }
};

export const {updateReminder} = reminderSlice.actions;

export const selectReminders = (state: SliceState) =>
  state.reminderState.reminders;

export default reminderSlice.reducer;
