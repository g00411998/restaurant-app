import { useEffect } from 'react';

export default function usePolling(refresh, intervalMs, isEnabled = true) {
  useEffect(() => {
    if (!isEnabled) {
      return undefined;
    }

    refresh();

    const timerId = setInterval(() => {
      if (!document.hidden) {
        refresh();
      }
    }, intervalMs);

    return () => clearInterval(timerId);
  }, [refresh, intervalMs, isEnabled]);
}
