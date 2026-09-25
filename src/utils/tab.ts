import type { Tab } from '../types/tab';

export function getTabTotal(tab: Tab): number {
  return tab.items.reduce((sum, item) => sum + item.price, 0);
}
