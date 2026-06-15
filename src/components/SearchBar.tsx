import React from 'react';
import {View, TextInput, TouchableOpacity, StyleSheet} from 'react-native';
import Icon from '@react-native-vector-icons/feather';
import {useSelector} from 'react-redux';
import {selectTheme} from '../redux/slices/app.slice';
import {colors} from '../theme';
import Text from './Text';
import {StatusFilter} from '../utils/search.utils';
import {useTranslation} from 'react-i18next';

interface Props {
  query: string;
  onQueryChange: (q: string) => void;
  filter: StatusFilter;
  onFilterChange: (f: StatusFilter) => void;
}

const filters: {key: StatusFilter; labelKey: string}[] = [
  {key: 'all', labelKey: 'search.all'},
  {key: 'pending', labelKey: 'search.pending'},
  {key: 'completed', labelKey: 'search.completed'},
];

export default function SearchBar({
  query,
  onQueryChange,
  filter,
  onFilterChange,
}: Props) {
  const {t} = useTranslation();
  const currentTheme = useSelector(selectTheme);

  const styles = StyleSheet.create({
    container: {
      marginBottom: 10,
    },
    inputRow: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: colors[currentTheme].input,
      borderRadius: 12,
      paddingHorizontal: 12,
      height: 42,
    },
    input: {
      flex: 1,
      fontFamily: 'Montserrat-Regular',
      fontSize: 15,
      color: colors[currentTheme].text,
      paddingVertical: 0,
      marginLeft: 8,
    },
    clearBtn: {
      padding: 4,
    },
    chipRow: {
      flexDirection: 'row',
      gap: 8,
      marginTop: 10,
    },
    chip: {
      paddingHorizontal: 14,
      paddingVertical: 6,
      borderRadius: 16,
      backgroundColor: colors[currentTheme].input,
    },
    chipActive: {
      backgroundColor: colors[currentTheme].button,
    },
  });

  return (
    <View style={styles.container}>
      <View style={styles.inputRow}>
        <Icon
          name="search"
          size={18}
          color={colors[currentTheme].inactive}
        />
        <TextInput
          style={styles.input}
          value={query}
          onChangeText={onQueryChange}
          placeholder={t('search.placeholder')}
          placeholderTextColor={colors[currentTheme].inactive}
          returnKeyType="search"
          autoCorrect={false}
        />
        {query.length > 0 && (
          <TouchableOpacity
            style={styles.clearBtn}
            onPress={() => onQueryChange('')}>
            <Icon
              name="x"
              size={18}
              color={colors[currentTheme].inactive}
            />
          </TouchableOpacity>
        )}
      </View>
      <View style={styles.chipRow}>
        {filters.map(f => {
          const active = filter === f.key;
          return (
            <TouchableOpacity
              key={f.key}
              style={[styles.chip, active && styles.chipActive]}
              onPress={() => onFilterChange(f.key)}>
              <Text
                size="small"
                bold={active}
                color={active ? colors[currentTheme].buttonText : undefined}>
                {t(f.labelKey)}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
}
