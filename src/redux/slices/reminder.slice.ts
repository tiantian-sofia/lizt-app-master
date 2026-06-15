import {PayloadAction, createSlice} from '@reduxjs/toolkit';
import uuid from 'react-native-uuid';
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
    addReminder: {
      reducer: (
        state,
        action: PayloadAction<{
          item: Reminder;
          notificationTitle: string;
          id: string;
        }>,
      ) => {
        const newItem: Reminder = {
          id: action.payload.id,
          title: action.payload.item.title,
          date: action.payload.item.date,
          freq: action.payload.item.freq,
        };
        state.reminders.push(newItem);
      },
      prepare: (payload: {item: Reminder; notificationTitle: string}) => ({
        payload: {...payload, id: uuid.v4().toString()},
      }),
    },
    removeReminder: (state, action: PayloadAction<{id: string}>) => {
      if (action.payload.id) {
        state.reminders = state.reminders.filter(
          el => el.id !== action.payload.id,
        );
      }
    },
    updateReminder: () => {
      // TODO
    },
    removeAll: state => {
      state.reminders = [];
    },
  },
});

export const {addReminder, removeReminder, updateReminder, removeAll} =
  reminderSlice.actions;

export const selectReminders = (state: SliceState) =>
  state.reminderState.reminders;

export default reminderSlice.reducer;
