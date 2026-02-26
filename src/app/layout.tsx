import '@/styles/global.css';
import 'react-image-crop/dist/ReactCrop.css';

/** Prevents static prerender of /_not-found and other root-level routes that hit useContext null. */
export const dynamic = 'force-dynamic';

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        {children}
      </body>
    </html>
  );
}
