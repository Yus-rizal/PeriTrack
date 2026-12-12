import { useEffect, useRef, useState, useSyncExternalStore } from 'react';

import { toStockRow } from '@/controllers/use-stock-controller';
import { getPrinters, getStockItem, getStockVersion, stockTitle, subscribeStock, takeStock } from '@/models/stock';

const TOAST_MS = 2500; // same toast as Add stock / Add user (motion-spec §4.6)

/**
 * CONTROLLER · 06d Use stock sheet (tap a row on the Stock screen) and the 06e "taken" toast.
 * Quantity runs from 1 to what is in stock; "Left after" follows it. Toner also asks which printer it goes in.
 */
export function useTakeStockController() {
  const [open, setOpen] = useState(false);
  const [itemId, setItemId] = useState<string | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [printerId, setPrinterId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  // Re-read the item if its count changes (here or through Add stock).
  useSyncExternalStore(subscribeStock, getStockVersion, getStockVersion);

  useEffect(
    () => () => {
      if (toastTimer.current) clearTimeout(toastTimer.current);
    },
    [],
  );

  const item = itemId ? getStockItem(itemId) : undefined;
  const inStock = item?.quantity ?? 0;
  // Never more than is in stock; 0 when the item is out of stock.
  const shown = Math.min(quantity, inStock);
  const toner = item?.type === 'toner';

  const showToast = (message: string) => {
    if (toastTimer.current) clearTimeout(toastTimer.current);
    setToast(message);
    toastTimer.current = setTimeout(() => setToast(null), TOAST_MS);
  };

  return {
    open,
    /** Opens the sheet for a row of the stock list. */
    openSheet: (id: string) => {
      const picked = getStockItem(id);
      if (!picked) return;
      setItemId(id);
      setQuantity(1);
      setPrinterId(picked.printerId ?? null);
      setError(null);
      setOpen(true);
    },
    // The item stays set so the sheet keeps its content while it slides away.
    closeSheet: () => setOpen(false),

    item: item ? toStockRow(item) : null,
    toner,
    outOfStock: !!item && inStock === 0,
    quantity: shown,
    leftAfter: inStock - shown,
    canDecrement: shown > 1,
    canIncrement: shown < inStock,
    decrement: () => setQuantity((q) => Math.max(1, Math.min(q, inStock) - 1)),
    increment: () => setQuantity((q) => Math.min(inStock, q + 1)),
    printers: getPrinters(),
    printerId,
    setPrinterId,
    error,
    canSubmit: shown >= 1 && (!toner || !!printerId),

    submit: () => {
      if (!itemId) return;
      const result = takeStock(itemId, shown);
      if (!result.ok) {
        setError(result.error);
        return;
      }
      setOpen(false);
      showToast(`${result.taken} × ${stockTitle(result.item)} taken · ${result.item.quantity} left`);
    },

    toast,
  };
}
