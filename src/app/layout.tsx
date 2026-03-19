import type { Metadata, Viewport } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Talons AI — Personal AI Assistant',
  description: 'Your personal AI assistant by Talons Protocol. Multi-model, multi-channel, zero-config.',
  icons: { icon: '/favicon.ico' },
  openGraph: {
    title: 'Talons AI',
    description: 'Personal AI Assistant by Talons Protocol',
    type: 'website',
  },
};

export const viewport: Viewport = {
  themeColor: '#08090d',
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark">
      <body className="font-sans antialiased bg-talons-bg text-talons-text overflow-hidden">
        <div className="noise-overlay" />
        {children}
      </body>
    </html>
  );
}
