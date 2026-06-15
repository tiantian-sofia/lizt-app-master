import {MainList} from '../redux/slices/list.slice';
import {getPendingItemsMainList} from './items.utils';

export type StatusFilter = 'all' | 'pending' | 'completed';

export interface MatchInfo {
  type: 'list' | 'category' | 'item';
  matchedText: string;
  categoryTitle?: string;
}

export interface SearchResult {
  mainList: MainList;
  matches: MatchInfo[];
}

export function searchLists(
  lists: MainList[],
  query: string,
  filter: StatusFilter,
): SearchResult[] {
  const q = query.trim().toLowerCase();

  // First apply status filter
  const filtered = lists.filter(ml => {
    const pending = getPendingItemsMainList(ml.items);
    if (filter === 'pending') {
      return pending > 0;
    }
    if (filter === 'completed') {
      return pending === 0 && ml.items.length > 0;
    }
    return true;
  });

  // If no query, return all filtered lists with empty matches
  if (q === '') {
    return filtered.map(ml => ({mainList: ml, matches: []}));
  }

  // Search across all three levels
  const results: SearchResult[] = [];

  for (const ml of filtered) {
    const matches: MatchInfo[] = [];

    // Check MainList title
    if (ml.title.toLowerCase().includes(q)) {
      matches.push({type: 'list', matchedText: ml.title});
    }

    // Check categories and items
    for (const cat of ml.items) {
      if (cat.title.toLowerCase().includes(q)) {
        matches.push({type: 'category', matchedText: cat.title});
      }
      for (const item of cat.items) {
        if (item.title.toLowerCase().includes(q)) {
          matches.push({
            type: 'item',
            matchedText: item.title,
            categoryTitle: cat.title,
          });
        }
      }
    }

    if (matches.length > 0) {
      results.push({mainList: ml, matches});
    }
  }

  return results;
}
