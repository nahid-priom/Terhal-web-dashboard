import type { NextPageContext } from 'next';

/**
 * Custom Pages Router _error page.
 * Uses plain React only — no next/document (Html, Head, etc.) so that
 * prerender of /404 and /500 does not trigger "Html should not be imported outside of pages/_document".
 */
function Error({ statusCode }: { statusCode?: number }) {
  const title = statusCode === 404 ? 'Page not found' : statusCode === 500 ? 'Server error' : 'An error occurred';
  const message =
    statusCode === 404
      ? 'The page you are looking for does not exist.'
      : statusCode === 500
        ? 'Something went wrong on our end.'
        : 'An unexpected error occurred.';

  return (
    <div style={{ padding: 48, textAlign: 'center', fontFamily: 'system-ui, sans-serif' }}>
      <h1 style={{ fontSize: 24, marginBottom: 8 }}>{statusCode ?? 'Error'}</h1>
      <p style={{ fontSize: 16, color: '#666' }}>{title}</p>
      <p style={{ fontSize: 14, color: '#888' }}>{message}</p>
    </div>
  );
}

Error.getInitialProps = ({ res, err }: NextPageContext) => {
  const statusCode = res ? res.statusCode : err ? err.statusCode : 404;
  return { statusCode };
};

export default Error;
