import {Item, List, MainList} from '../redux/slices/list.slice';

export function getPendingItems(items: Item[]) {
  let total = 0;
  let pending = 0;

  items.forEach(el => {
    total += el.quantity;
    pending += el.quantityDone || 0;
  });

  return total - pending;
}

export function getCategoryProgress(items: Item[]) {
  let total = 0;
  let done = 0;

  items.forEach(el => {
    total += el.quantity;
    done += el.quantityDone || 0;
  });

  const percent = total === 0 ? 0 : Math.round((done / total) * 100);
  return {done, total, percent};
}

export function getPendingItemsMainList(listItems: List[]) {
  let total = 0;
  let pending = 0;

  listItems.forEach(mainList => {
    mainList.items.forEach(el => {
      total += el.quantity;
      pending += el.quantityDone || 0;
    });
  });

  return total - pending;
}

export function getMainListProgress(listItems: List[]) {
  let total = 0;
  let done = 0;

  listItems.forEach(mainList => {
    mainList.items.forEach(el => {
      total += el.quantity;
      done += el.quantityDone || 0;
    });
  });

  const percent = total === 0 ? 0 : Math.round((done / total) * 100);
  return {done, total, percent};
}

export function getElementById(items: MainList[], id: string) {
  return items.find(el => el.id === id);
}
