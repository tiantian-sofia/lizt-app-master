import React from 'react';
import {View, StyleSheet} from 'react-native';
import Text from './Text';
import {colors, TTheme} from '../theme';
import {useSelector} from 'react-redux';
import {selectTheme} from '../redux/slices/app.slice';

interface Props {
  percentage: number;
}

const COMPLETE_COLOR = '#34C759';
const TRACK_COLOR_LIGHT = '#E5E5EA';
const TRACK_COLOR_DARK = '#3A3A3C';

export default function ProgressBar({percentage}: Props) {
  const currentTheme: TTheme = useSelector(selectTheme);
  const isComplete = percentage === 100;
  const fillColor = isComplete
    ? COMPLETE_COLOR
    : colors[currentTheme].button;
  const trackColor =
    currentTheme === 'dark' ? TRACK_COLOR_DARK : TRACK_COLOR_LIGHT;

  return (
    <View style={styles.container}>
      <View style={[styles.track, {backgroundColor: trackColor}]}>
        <View
          style={[
            styles.fill,
            {
              width: `${percentage}%`,
              backgroundColor: fillColor,
            },
          ]}
        />
      </View>
      <Text
        size="small"
        color={isComplete ? COMPLETE_COLOR : colors[currentTheme].text}
        bold={isComplete}>
        {`${percentage}%`}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  track: {
    flex: 1,
    height: 6,
    borderRadius: 3,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    borderRadius: 3,
  },
});
