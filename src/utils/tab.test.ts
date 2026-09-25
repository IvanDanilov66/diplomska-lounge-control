import { describe, expect, it } from 'vitest';
import type { Tab, TabItem } from '../types/tab';
import { getTabTotal } from './tab';

function makeItem(price: number): TabItem {
  return {
    id: String(price),
    label: 'Item',
    price,
    durationMinutes: 0,
    stationId: null,
    startedAt: 0,
  };
}

describe('getTabTotal', () => {
  it('is 0 for an empty tab', () => {
    const tab: Tab = { id: 't', customerName: 'Test', items: [] };
    expect(getTabTotal(tab)).toBe(0);
  });

  it('adds up the prices of all items', () => {
    const tab: Tab = {
      id: 't',
      customerName: 'Test',
      items: [makeItem(150), makeItem(100), makeItem(80)],
    };
    expect(getTabTotal(tab)).toBe(330);
  });
});
