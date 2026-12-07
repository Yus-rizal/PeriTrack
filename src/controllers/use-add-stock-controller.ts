import { useEffect, useRef, useState } from 'react';

import {
  addStock,
  getPrinters,
  getStockLocations,
  STOCK_CATEGORIES,
  stockTitle,
  TONER_COLOURS,
  type StockType,
  type TonerColour,
} from '@/models/stock';

const TOAST_MS = 2500; // same toast as Add user (motion-spec §4.6)

const TYPES: { value: StockType; label: string }[] = [
  { value: 'toner', label: 'Toner' },
  { value: 'other', label: 'Other product' },
];

/**
 * CONTROLLER · 06a / 06b Add stock sheet and the "added" toast.
 * Owns the form; saving goes through the stock model.
 */
export function useAddStockController() {
  const [open, setOpen] = useState(false);
  const [type, setType] = useState<StockType>('toner');
  const [printerId, setPrinterId] = useState<string | null>(null);
  const [model, setModel] = useState('');
  const [colour, setColour] = useState<TonerColour | null>('Black');
  const [category, setCategory] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [alertBelow, setAlertBelow] = useState('2');
  const [location, setLocation] = useState<string | null>('IT Store');
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(
    () => () => {
      if (toastTimer.current) clearTimeout(toastTimer.current);
    },
    [],
  );

  const reset = () => {
    setType('toner');
    setPrinterId(null);
    setModel('');
    setColour('Black');
    setCategory(null);
    setName('');
    setQuantity(1);
    setAlertBelow('2');
    setLocation('IT Store');
    setError(null);
  };

  const showToast = (message: string) => {
    if (toastTimer.current) clearTimeout(toastTimer.current);
    setToast(message);
    toastTimer.current = setTimeout(() => setToast(null), TOAST_MS);
  };

  const canSubmit =
    quantity >= 1 &&
    !!location &&
    (type === 'toner' ? !!printerId && model.trim().length > 0 && !!colour : !!category && name.trim().length > 0);

  return {
    open,
    openSheet: () => {
      reset();
      setOpen(true);
    },
    closeSheet: () => setOpen(false),

    types: TYPES,
    type,
    setType: (t: StockType) => {
      setType(t);
      setError(null);
    },
    printers: getPrinters(),
    printerId,
    setPrinterId,
    model,
    setModel,
    colours: TONER_COLOURS,
    colour,
    setColour,
    categories: STOCK_CATEGORIES,
    category,
    setCategory,
    name,
    setName,
    quantity,
    decrement: () => setQuantity((q) => Math.max(1, q - 1)),
    increment: () => setQuantity((q) => q + 1),
    alertBelow,
    /** Digits only. */
    setAlertBelow: (v: string) => setAlertBelow(v.replace(/\D/g, '')),
    locations: getStockLocations(),
    location,
    setLocation,
    error,
    canSubmit,

    submit: () => {
      const result = addStock({
        type,
        printerId,
        model,
        colour,
        category,
        name,
        quantity,
        alertBelow: alertBelow === '' ? 0 : Number(alertBelow),
        location,
      });
      if (!result.ok) {
        setError(result.error);
        return;
      }
      setOpen(false);
      showToast(`${result.added} × ${stockTitle(result.item)} added`);
    },

    toast,
  };
}
