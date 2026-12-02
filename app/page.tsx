export default function HomePage() {
  return (
    <main style={{ width: '100vw', height: '100vh', overflow: 'hidden' }}>
      <iframe
        src="/app.html"
        title="Shree Smart Library"
        style={{ width: '100%', height: '100%', border: 'none' }}
      />
    </main>
  );
}
