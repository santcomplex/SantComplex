'use client';

import dynamic from 'next/dynamic';

const SpaApp = dynamic(() => import('./SpaApp'), {
  ssr: false,
  loading: () => <main className="container section" aria-live="polite">Loading Sant Complex…</main>,
});

export default function ClientOnly() {
  return <SpaApp />;
}
