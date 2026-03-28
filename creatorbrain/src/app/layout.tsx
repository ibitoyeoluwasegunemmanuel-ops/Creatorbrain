import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'CreatorBrain — AI Content Platform',
  description: 'Your AI-powered content empire. Script → Visuals → Video → Auto-post. All powered by a single AI brain.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
