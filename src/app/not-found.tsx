/** Minimal server component so prerender of /_not-found does not use client context (useContext). No Link to avoid client tree. */
export default function NotFound() {
  return (
    <div style={{ padding: 48, textAlign: 'center', fontFamily: 'system-ui, sans-serif' }}>
      <h1 style={{ fontSize: 24, marginBottom: 8 }}>404</h1>
      <p style={{ fontSize: 16, color: '#666', marginBottom: 16 }}>Page not found</p>
      <a href="/" style={{ color: '#6341F0', textDecoration: 'underline' }}>
        Return home
      </a>
    </div>
  );
}
