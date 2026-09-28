import { describe, expect, it } from 'vitest';
import type { Tab, TabItem } from '../types/tab';
import {
  createProductTabItem,
  createTabItemRemovalEntry,
  getTabItemRemovalId,
  getTabTotal,
  needsRemovalReason,
  parseTab,
  parseTabItem,
  tabItemToSale,
} from './tab';

const at = new Date(2026, 8, 28, 20, 0).getTime();

function makeItem(price: number): TabItem {
  return {
    id: String(price),
    label: 'Item',
    category: 'products',
    price,
    durationMinutes: 0,
    stationId: null,
    productId: null,
    startedAt: at,
    endedAt: at,
  };
}

function makeTab(items: TabItem[]): Tab {
  return { id: 't', customerName: 'Marko', items, createdAt: at };
}

describe('getTabTotal', () => {
  it('is 0 for an empty tab', () => {
    expect(getTabTotal(makeTab([]))).toBe(0);
  });

  it('adds up the prices of all items', () => {
    expect(
      getTabTotal(makeTab([makeItem(150), makeItem(100), makeItem(80)])),
    ).toBe(330);
  });
});

describe('createProductTabItem', () => {
  it('puts a drink on the tab and remembers which product it was', () => {
    const item = createProductTabItem(
      { id: 'p1', name: 'Coca-Cola', price: 100, stock: 5 },
      at,
      'i1',
    );

    expect(item).toEqual({
      id: 'i1',
      label: 'Coca-Cola',
      category: 'products',
      price: 100,
      durationMinutes: 0,
      stationId: null,
      productId: 'p1',
      startedAt: at,
      endedAt: at,
    });
  });
});

describe('tabItemToSale', () => {
  it('turns a tab item into a sale with the customer name', () => {
    const sale = tabItemToSale(makeItem(100), 'Marko');

    expect(sale.source).toBe('tab');
    expect(sale.customerName).toBe('Marko');
    expect(sale.amount).toBe(100);
    expect(sale.businessDate).toBe('2026-09-28');
  });

  it('counts an item from after midnight for the previous business day', () => {
    const lateItem = {
      ...makeItem(100),
      startedAt: new Date(2026, 8, 29, 1, 30).getTime(),
    };

    expect(tabItemToSale(lateItem, 'Marko').businessDate).toBe('2026-09-28');
  });
});

describe('parseTabItem', () => {
  it('reads a valid item', () => {
    expect(parseTabItem(makeItem(100))).toEqual(makeItem(100));
  });

  it.each([
    ['not an object', 'hello'],
    ['a missing price', { ...makeItem(100), price: undefined }],
    ['a birthday category', { ...makeItem(100), category: 'birthday' }],
  ])('rejects %s', (_, value) => {
    expect(parseTabItem(value)).toBeNull();
  });
});

describe('parseTab', () => {
  it('reads a tab and skips broken items', () => {
    const tab = parseTab('t1', {
      customerName: 'Ana',
      items: [makeItem(150), { broken: true }],
      createdAt: at,
    });

    expect(tab?.customerName).toBe('Ana');
    expect(tab?.items).toHaveLength(1);
  });

  it('rejects a tab without a list of items', () => {
    expect(parseTab('t1', { customerName: 'Ana' })).toBeNull();
  });
});

describe('removing a timer item from a tab', () => {
  const timerItem: TabItem = {
    ...makeItem(100),
    id: 'i1',
    label: 'VR 1 - 30m',
    category: 'VR',
    durationMinutes: 30,
    stationId: 'vr1',
  };

  it('needs a reason for a timer item, not for a drink', () => {
    expect(needsRemovalReason(timerItem)).toBe(true);
    expect(needsRemovalReason(makeItem(100))).toBe(false);
  });

  it('gives the history entry an id made of the tab and the item', () => {
    expect(getTabItemRemovalId(makeTab([timerItem]), timerItem)).toBe(
      't_i1_removed',
    );
  });

  it('creates the history entry with the removed price', () => {
    expect(
      createTabItemRemovalEntry(
        makeTab([timerItem]),
        timerItem,
        'Customer did not play',
      ),
    ).toEqual({
      action: 'tab-item-remove',
      saleId: 't_i1',
      saleLabel: 'VR 1 - 30m',
      businessDate: '2026-09-28',
      before: { amount: 100, durationMinutes: 30 },
      after: null,
      detail: "Removed from Marko's tab",
      reason: 'Customer did not play',
    });
  });
});
