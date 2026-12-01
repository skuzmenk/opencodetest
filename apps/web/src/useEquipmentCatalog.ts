import { useCallback, useEffect, useState } from 'react';
import { fetchEquipment, type Equipment } from './api.ts';

export type CatalogLoadState =
  | { state: 'loading' }
  | { state: 'loaded'; equipment: Equipment[] }
  | { state: 'error'; message: string };

export function useEquipmentCatalog(): {
  loadState: CatalogLoadState;
  retry: () => void;
} {
  const [loadState, setLoadState] = useState<CatalogLoadState>({ state: 'loading' });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    fetchEquipment(controller.signal)
      .then((equipment) => {
        if (!controller.signal.aborted) {
          setLoadState({ state: 'loaded', equipment });
        }
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;
        const message = error instanceof Error ? error.message : 'Unknown error';
        setLoadState({ state: 'error', message });
      });

    return () => controller.abort();
  }, [attempt]);

  const retry = useCallback(() => {
    setLoadState({ state: 'loading' });
    setAttempt((count) => count + 1);
  }, []);

  return { loadState, retry };
}
