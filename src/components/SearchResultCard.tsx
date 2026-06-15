import React from 'react';
import {
  View,
  StyleSheet,
  Image,
  useWindowDimensions,
  TouchableOpacity,
} from 'react-native';
import Icon from '@react-native-vector-icons/feather';
import {useSelector} from 'react-redux';
import {useNavigation} from '@react-navigation/native';
import FastImage from 'react-native-fast-image';
import DefaultImage from '../assets/default.jpg';
import {selectTheme} from '../redux/slices/app.slice';
import {colors} from '../theme';
import {getPendingItemsMainList} from '../utils/items.utils';
import {SearchResult} from '../utils/search.utils';
import Text from './Text';
import {HomeScreenNavigationProp} from '../navigation/App';
import {useTranslation} from 'react-i18next';

const defaultImageUri = Image.resolveAssetSource(DefaultImage)?.uri;

interface Props {
  result: SearchResult;
  query: string;
}

function HighlightedText({
  text,
  query,
  bold,
  size,
}: {
  text: string;
  query: string;
  bold?: boolean;
  size?: 'body' | 'small' | 'normal';
}) {
  const currentTheme = useSelector(selectTheme);
  if (!query) {
    return (
      <Text size={size} bold={bold}>
        {text}
      </Text>
    );
  }
  const lower = text.toLowerCase();
  const q = query.toLowerCase();
  const idx = lower.indexOf(q);
  if (idx === -1) {
    return (
      <Text size={size} bold={bold}>
        {text}
      </Text>
    );
  }
  const before = text.slice(0, idx);
  const match = text.slice(idx, idx + q.length);
  const after = text.slice(idx + q.length);
  return (
    <Text size={size} bold={bold}>
      {before}
      <Text size={size} bold color={colors[currentTheme].button}>
        {match}
      </Text>
      {after}
    </Text>
  );
}

export default function SearchResultCard({result, query}: Props) {
  const {t} = useTranslation();
  const {width} = useWindowDimensions();
  const currentTheme = useSelector(selectTheme);
  const navigation = useNavigation<HomeScreenNavigationProp>();
  const {mainList, matches} = result;
  const pending = getPendingItemsMainList(mainList.items);

  const styles = StyleSheet.create({
    card: {
      flexDirection: 'row',
      width: width * 0.85,
      marginLeft: 5,
      height: 120,
      backgroundColor: colors[currentTheme].background,
      overflow: 'hidden',
    },
    imageContainer: {
      overflow: 'hidden',
      width: 120,
      height: 120,
    },
    image: {
      width: 120,
      height: 120,
    },
    content: {
      padding: 15,
      paddingHorizontal: 20,
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      flex: 1,
    },
    titleContainer: {
      flex: 1,
      gap: 4,
    },
    swipeContainer: {
      padding: 5,
      marginBottom: 15,
      flexDirection: 'row',
    },
  });

  // Build match summary: show up to 2 match hints
  const categoryMatches = matches.filter(m => m.type === 'category');
  const itemMatches = matches.filter(m => m.type === 'item');

  return (
    <View style={styles.swipeContainer}>
      <TouchableOpacity
        style={styles.card}
        activeOpacity={0.7}
        onPress={() =>
          navigation.navigate('Details', {itemId: mainList.id})
        }>
        <View style={styles.imageContainer}>
          <FastImage
            source={{
              uri: mainList.image !== '' ? mainList.image : defaultImageUri,
            }}
            style={styles.image}
            resizeMode="cover"
          />
        </View>
        <View style={styles.content}>
          <View style={styles.titleContainer}>
            <HighlightedText
              text={mainList.title}
              query={query}
              bold
              size="body"
            />
            <Text size="small" color={colors[currentTheme].text}>
              {`${pending} ${
                pending === 1 ? t('common.pending') : t('common.pendings')
              }`}
            </Text>
            {categoryMatches.length > 0 && (
              <Text size="small" color={colors[currentTheme].inactive}>
                {`${t('search.matchCategory')}: `}
                <HighlightedText
                  text={categoryMatches[0].matchedText}
                  query={query}
                  size="small"
                />
              </Text>
            )}
            {itemMatches.length > 0 && (
              <Text size="small" color={colors[currentTheme].inactive}>
                {`${t('search.matchItem')}: `}
                <HighlightedText
                  text={itemMatches[0].matchedText}
                  query={query}
                  size="small"
                />
              </Text>
            )}
          </View>
          <Icon
            name="chevron-right"
            color={colors[currentTheme].text}
            size={30}
          />
        </View>
      </TouchableOpacity>
    </View>
  );
}
