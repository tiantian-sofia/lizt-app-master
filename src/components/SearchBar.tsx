import React from 'react';
import {StyleSheet, TextInput, TouchableOpacity, View} from 'react-native';
import Icon from '@react-native-vector-icons/feather';
import {useSelector} from 'react-redux';
import {selectTheme} from '../redux/slices/app.slice';
import {colors} from '../theme';
import Text from './Text';
import {useTranslation} from 'react-i18next';

interface Props {
  query: string;
  onChangeQuery: (text: string) => void;
  filterPending: boolean;
  onToggleFilterPending: () => void;
}

export default function SearchBar({
  query,
  onChangeQuery,
  filterPending,
  onToggleFilterPending,
}: Props) {
  const {t} = useTranslation();
  const currentTheme = useSelector(selectTheme);

  const styles = StyleSheet.create({
    container: {
      gap: 10,
      marginBottom: 15,
    },
    inputContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      borderColor: '#e7e8e9',
      borderWidth: 1,
      backgroundColor: colors[currentTheme].background,
      borderRadius: 10,
      paddingHorizontal: 12,
      height: 44,
    },
    input: {
      flex: 1,
      fontSize: 14,
      fontFamily: 'Montserrat',
      color: colors[currentTheme].text,
      marginLeft: 8,
      height: 44,
      padding: 0,
    },
    filterRow: {
      flexDirection: 'row',
    },
    filterChip: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: 12,
      paddingVertical: 6,
      borderRadius: 16,
      borderWidth: 1,
      borderColor: colors[currentTheme].button,
      backgroundColor: filterPending
        ? colors[currentTheme].button
        : 'transparent',
      gap: 5,
    },
  });

  return (
    <View style={styles.container}>
      <View style={styles.inputContainer}>
        <Icon name="search" size={18} color={colors[currentTheme].inactive} />
        <TextInput
          style={styles.input}
          placeholder={t('homeScreen.searchPlaceholder')}
          placeholderTextColor={colors[currentTheme].inactive}
          value={query}
          onChangeText={onChangeQuery}
          autoCorrect={false}
        />
        {query.length > 0 && (
          <TouchableOpacity onPress={() => onChangeQuery('')}>
            <Icon name="x" size={18} color={colors[currentTheme].inactive} />
          </TouchableOpacity>
        )}
      </View>
      <View style={styles.filterRow}>
        <TouchableOpacity
          style={styles.filterChip}
          onPress={onToggleFilterPending}>
          <Icon
            name="clock"
            size={14}
            color={
              filterPending
                ? colors[currentTheme].buttonText
                : colors[currentTheme].button
            }
          />
          <Text
            size="small"
            color={
              filterPending
                ? colors[currentTheme].buttonText
                : colors[currentTheme].button
            }>
            {t('homeScreen.filterPending')}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}
