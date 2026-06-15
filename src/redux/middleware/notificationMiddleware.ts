import {Middleware} from '@reduxjs/toolkit';
import {
  addReminder,
  removeReminder,
  removeAll,
} from '../slices/reminder.slice';
import {
  addNotification,
  removeNotification,
  removeAllNotifications,
} from '../../services/notification.service';

/**
 * Redux middleware that handles notification side-effects for reminder actions.
 * Keeps the reducer pure by intercepting actions after state mutation and
 * firing async Notifee calls separately.
 */
export const notificationMiddleware: Middleware = _store => next => action => {
  // Process the action through the reducer chain first (pure state mutation)
  const result = next(action);

  // Then handle async notification side-effects
  if (addReminder.match(action)) {
    const {item, notificationTitle, id} = action.payload;
    const reminder = {
      id,
      title: item.title,
      date: item.date,
      freq: item.freq,
    };
    addNotification(notificationTitle, reminder)
      .then(() => console.log('notification created'))
      .catch(e => console.log('error ', e));
  }

  if (removeReminder.match(action)) {
    if (action.payload.id) {
      removeNotification(action.payload.id)
        .then(() => console.log('notification removed'))
        .catch(e => console.log('error ', e));
    }
  }

  if (removeAll.match(action)) {
    removeAllNotifications()
      .then(() => console.log('all removed'))
      .catch(err => console.log({err}));
  }

  return result;
};
