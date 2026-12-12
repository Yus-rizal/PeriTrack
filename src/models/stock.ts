/**
 * MODEL · Stock
 * Consumables and spare products kept in store: toner for printers, and any other product (cables, mice…).
 * No React, no UI. In memory until there is a backend. Figma: 06 · Stock, 06a / 06b Add stock, 06d Use stock.
 */
import { getDevicesByKind, getLocations } from '@/models/device';

export type StockType = 'toner' | 'other';
export type TonerColour = 'Black' | 'Cyan' | 'Magenta' | 'Yellow';
export const TONER_COLOURS: TonerColour[] = ['Black', 'Cyan', 'Magenta', 'Yellow'];

/** Categories offered for "Other product" (06b). */
export const STOCK_CATEGORIES = ['Cables', 'Mouse', 'Keyboard ', 'Other'] as const;

export type StockItem = {
  id: string;
  type: StockType;
  /** Toner: the model without the colour, e.g. "Canon C-EXV 49". Other: the product name. */
  name: string;
  /** Toner only: asset name of the printer it fits, e.g. "PKNP4226". */
  printerId?: string;
  colour?: TonerColour;
  /** Other products only, e.g. "Accessories". */
  category?: string;
  location: string;
  quantity: number;
  /** "Alert when below": at or under this count the item shows as low stock. */
  alertBelow: number;
};

/** In stock / Low / Out, for the row pill (motion-spec §4.7). */
export type StockLevel = 'ok' | 'low' | 'out';

/** Stock list sections (Figma 06 · Stock), in display order. Other products are grouped by their name. */
export type StockGroup = 'toner' | 'cables' | 'mouse' | 'keyboard' | 'other';
export const STOCK_GROUPS: { key: StockGroup; title: string }[] = [
  { key: 'toner', title: 'Toner' },
  { key: 'cables', title: 'Cables' },
  { key: 'mouse', title: 'Mouse' },
  { key: 'keyboard', title: 'Keyboard' },
  { key: 'other', title: 'Other products' },
];

/** Also catches bare model codes such as "Dell KB216d1" (keyboard) and "Dell MS116t1" (mouse). */
export function stockGroup(item: Pick<StockItem, 'type' | 'name'>): StockGroup {
  if (item.type === 'toner') return 'toner';
  const n = item.name.toLowerCase();
  if (/cable|charger|adapter|hdmi|usb/.test(n)) return 'cables';
  if (/keyboard|\bkb\d/.test(n)) return 'keyboard';
  if (/mouse|\bms\d/.test(n)) return 'mouse';
  return 'other';
}

export function stockLevel(item: StockItem): StockLevel {
  if (item.quantity <= 0) return 'out';
  if (item.quantity <= item.alertBelow) return 'low';
  return 'ok';
}

/** Row title: toner adds its colour ("Canon C-EXV 49 Black"); other products show their name. */
export function stockTitle(item: StockItem): string {
  return item.type === 'toner' && item.colour ? `${item.name} ${item.colour}` : item.name;
}

export type PrinterOption = { id: string; model: string };

/** Printers a toner can be stocked for: every printer in the device list. */
export function getPrinters(): PrinterOption[] {
  return getDevicesByKind('printer').map((d) => ({ id: d.id, model: d.model }));
}

export function printerModel(id: string | undefined): string {
  return getPrinters().find((p) => p.id === id)?.model ?? 'Unknown printer';
}

/** Where stock can be kept: the IT Store first, then every place already used by a device. */
export function getStockLocations(): string[] {
  return [...new Set(['IT Store', ...getLocations()])];
}

// Sample stock from the Figma frame 06 · Stock (2026-12-07).
let nextId = 10;
const ITEMS: StockItem[] = [
  { id: 'STK-1', type: 'toner', name: 'Canon C-EXV 49', colour: 'Black', printerId: 'PKNP4226', location: 'IT Store', quantity: 8, alertBelow: 2 },
  { id: 'STK-2', type: 'toner', name: 'Canon C-EXV 49', colour: 'Cyan', printerId: 'PKNP4226', location: 'IT Store', quantity: 2, alertBelow: 2 },
  { id: 'STK-3', type: 'toner', name: 'Canon C-EXV 49', colour: 'Magenta', printerId: 'PKNP4226', location: 'IT Store', quantity: 0, alertBelow: 2 },
  { id: 'STK-4', type: 'toner', name: 'HP 59A', colour: 'Black', printerId: 'MYPKNPR0007', location: 'IT Store', quantity: 12, alertBelow: 3 },
  { id: 'STK-5', type: 'other', name: 'USB-C cable 1m', category: 'Accessories', location: 'IT Store', quantity: 25, alertBelow: 5 },
  { id: 'STK-6', type: 'other', name: 'Wireless mouse', category: 'Accessories', location: 'IT Store', quantity: 6, alertBelow: 2 },
  { id: 'STK-7', type: 'other', name: 'Wired mouse', category: 'Accessories', location: 'IT Store', quantity: 6, alertBelow: 2 },
  { id: 'STK-8', type: 'other', name: 'Wireless keyboard', category: 'Accessories', location: 'IT Store', quantity: 6, alertBelow: 2 },
  { id: 'STK-9', type: 'other', name: 'Wired keyboard', category: 'Accessories', location: 'IT Store', quantity: 6, alertBelow: 2 },
];

export function getStock(): StockItem[] {
  return ITEMS;
}

export function getStockItem(id: string): StockItem | undefined {
  return ITEMS.find((i) => i.id === id);
}

// Change signal so the Stock screen re-reads after an add or a take.
let version = 0;
const listeners = new Set<() => void>();
function changed() {
  version++;
  listeners.forEach((l) => l());
}
export function subscribeStock(l: () => void) {
  listeners.add(l);
  return () => {
    listeners.delete(l);
  };
}
export function getStockVersion() {
  return version;
}

export type NewStock = {
  type: StockType;
  printerId: string | null;
  model: string;
  colour: TonerColour | null;
  category: string | null;
  name: string;
  quantity: number;
  alertBelow: number;
  location: string | null;
};

export type AddStockResult = { ok: true; item: StockItem; added: number } | { ok: false; error: string };

/**
 * Saves the Add stock form (06a / 06b). An item that already exists — same printer + model + colour for toner,
 * same category + name + location for other products — gets the quantity added instead of a second row.
 */
export function addStock(input: NewStock): AddStockResult {
  const quantity = Math.floor(input.quantity);
  const alertBelow = Math.floor(input.alertBelow);
  if (!Number.isFinite(quantity) || quantity < 1) return { ok: false, error: 'Enter a quantity of at least 1.' };
  if (!Number.isFinite(alertBelow) || alertBelow < 0) return { ok: false, error: 'Enter an alert level of 0 or more.' };
  if (!input.location) return { ok: false, error: 'Choose where the stock is kept.' };

  let match: StockItem | undefined;
  let fresh: Omit<StockItem, 'id'>;
  if (input.type === 'toner') {
    const model = input.model.trim();
    if (!input.printerId) return { ok: false, error: 'Choose the printer this toner is for.' };
    if (!model) return { ok: false, error: 'Enter the toner model.' };
    if (!input.colour) return { ok: false, error: 'Choose a colour.' };
    match = ITEMS.find(
      (i) =>
        i.type === 'toner' &&
        i.printerId === input.printerId &&
        i.colour === input.colour &&
        i.name.toLowerCase() === model.toLowerCase(),
    );
    fresh = { type: 'toner', name: model, printerId: input.printerId, colour: input.colour, location: input.location, quantity, alertBelow };
  } else {
    const name = input.name.trim();
    if (!input.category) return { ok: false, error: 'Choose a category.' };
    if (!name) return { ok: false, error: 'Enter the product name.' };
    match = ITEMS.find(
      (i) =>
        i.type === 'other' &&
        i.category === input.category &&
        i.location === input.location &&
        i.name.toLowerCase() === name.toLowerCase(),
    );
    fresh = { type: 'other', name, category: input.category, location: input.location, quantity, alertBelow };
  }

  let item: StockItem;
  if (match) {
    match.quantity += quantity;
    match.alertBelow = alertBelow;
    item = match;
  } else {
    item = { id: `STK-${nextId++}`, ...fresh };
    ITEMS.push(item);
  }
  changed();
  return { ok: true, item, added: quantity };
}

export type TakeStockResult = { ok: true; item: StockItem; taken: number } | { ok: false; error: string };

/** Saves the Use stock sheet (06d): takes `quantity` out of an item, never below 0. */
export function takeStock(id: string, quantity: number): TakeStockResult {
  const item = getStockItem(id);
  if (!item) return { ok: false, error: 'This item is no longer in stock.' };
  const taken = Math.floor(quantity);
  if (!Number.isFinite(taken) || taken < 1) return { ok: false, error: 'Enter a quantity of at least 1.' };
  if (taken > item.quantity) {
    return {
      ok: false,
      error: item.quantity === 0 ? 'This item is out of stock.' : `Only ${item.quantity} left in stock.`,
    };
  }
  item.quantity -= taken;
  changed();
  return { ok: true, item, taken };
}
