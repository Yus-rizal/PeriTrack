import { goBack } from '@/controllers/navigation';
import { useState, useSyncExternalStore } from 'react';

import {
  getStock,
  getStockVersion,
  printerModel,
  STOCK_GROUPS,
  stockGroup,
  stockLevel,
  stockTitle,
  subscribeStock,
  type StockGroup,
  type StockItem,
  type StockLevel,
  type TonerColour,
} from '@/models/stock';

export type StockFilter = 'all' | 'toner' | 'other';

export type StockRow = {
  id: string;
  type: StockItem['type'];
  /** Section and icon: toner, cables, mouse, keyboard or other. */
  group: StockGroup;
  title: string;
  /** Printer model (toner) or "Category · Location" (other products). */
  detail: string;
  colour: TonerColour | null;
  quantity: number;
  level: StockLevel;
};

export type StockSection = { key: StockGroup; title: string; rows: StockRow[] };

const FILTERS: { value: StockFilter; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'toner', label: 'Toner' },
  { value: 'other', label: 'Other products' },
];

/** A stock item as the list (and the Use stock card) shows it. */
export function toStockRow(i: StockItem): StockRow {
  return {
    id: i.id,
    type: i.type,
    group: stockGroup(i),
    title: stockTitle(i),
    detail: i.type === 'toner' ? printerModel(i.printerId) : `${i.category ?? 'Other'} · ${i.location}`,
    colour: i.colour ?? null,
    quantity: i.quantity,
    level: stockLevel(i),
  };
}

/**
 * CONTROLLER · 06 Stock
 * Summary counts, search, the All / Toner / Other products filter, and back.
 */
export function useStockController() {
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<StockFilter>('all');
  // Re-read after Add stock.
  useSyncExternalStore(subscribeStock, getStockVersion, getStockVersion);

  const items = getStock();
  const rows = items.map(toStockRow);
  const q = query.trim().toLowerCase();
  const visible = rows.filter(
    (r) =>
      (filter === 'all' || r.type === filter) &&
      (!q || [r.title, r.detail, r.colour ?? ''].some((s) => s.toLowerCase().includes(q))),
  );

  const sections: StockSection[] = STOCK_GROUPS.map((g) => ({
    key: g.key,
    title: g.title,
    rows: visible.filter((r) => r.group === g.key),
  })).filter((s) => s.rows.length > 0);

  return {
    summary: {
      inStock: items.reduce((n, i) => n + i.quantity, 0),
      low: rows.filter((r) => r.level === 'low').length,
      out: rows.filter((r) => r.level === 'out').length,
    },
    query,
    setQuery,
    filters: FILTERS,
    filter,
    setFilter,
    sections,
    emptyText: q ? `Nothing in stock matches “${query.trim()}”.` : 'Nothing here yet. Tap Add stock to add an item.',

    // Figma 06 (2026-12-08): Stock is pushed from the dashboards' nav and has a back button.
    back: goBack,
  };
}
