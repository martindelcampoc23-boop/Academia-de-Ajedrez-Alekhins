'use client';

import { useEffect } from 'react';

interface Props {
  page: string;
  productName?: string;
}

export function StoreVisitTracker({ page, productName }: Props) {
  useEffect(() => {
    try {
      const key = `alekhins_visit_${page}`;
      if (sessionStorage.getItem(key)) return;
      sessionStorage.setItem(key, '1');

      fetch('/api/track/visit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          page,
          productName: productName || '',
          referrer: document.referrer || 'Directo',
        }),
        keepalive: true,
      }).catch(() => {});
    } catch {
      // ignore storage errors
    }
  }, [page, productName]);

  return null;
}
