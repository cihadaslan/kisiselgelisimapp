import { useCallback, useEffect, useRef, useState } from 'react';
import type { AppData } from '../types';
import { defaultAppData } from './defaults';
import { loadAppData, saveAppData } from './storage';

/** Uygulama verisini yükler ve her değişiklikte cihaza kaydeder. */
export function useAppData() {
  const [data, setData] = useState<AppData | null>(null);
  const loaded = useRef(false);

  useEffect(() => {
    loadAppData().then((d) => {
      loaded.current = true;
      setData(d);
    });
  }, []);

  const update = useCallback((fn: (prev: AppData) => AppData) => {
    setData((prev) => {
      const next = fn(prev ?? defaultAppData());
      if (loaded.current) saveAppData(next).catch(() => undefined);
      return next;
    });
  }, []);

  const reset = useCallback(() => update(() => defaultAppData()), [update]);

  return { data, update, reset };
}
