'use client';
import { useEffect } from 'react';

export default function HomePage() {
  useEffect(() => {
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw.js').catch(() => {});
    }
  }, []);

  return (
    <main style={{ width: '100vw', height: '100vh', overflow: 'hidden' }}>
      <iframe
        src="/app.html"
        title="KailashaTech Library"
        style={{ width: '100%', height: '100%', border: 'none' }}
      />
    </main>
  );
}
