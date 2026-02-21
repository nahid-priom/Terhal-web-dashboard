/** Opt out of static prerender to avoid useContext null during SSG (Sentry/client hooks). */
export const dynamic = 'force-dynamic';

export default function SentryExampleLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
