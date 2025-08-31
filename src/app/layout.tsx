import type { Metadata } from 'next';
import './globals.css';
import { Providers } from '@/components/providers';
import { Toaster } from "@/components/ui/toaster";
import { Inter } from 'next/font/google'
import BottomNav from '@/components/bottom-nav';

export const metadata: Metadata = {
  title: 'NoteFlow',
  description: 'An elegant, modern notebook application.',
};

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' })

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning className="dark h-full">
      <body className={`${inter.variable} font-sans antialiased h-full`}>
        <Providers>
            <div className="md:max-w-4xl md:mx-auto h-full flex flex-col">
                <main className="flex-1 overflow-y-auto">{children}</main>
                <div className="flex-shrink-0">
                    <BottomNav />
                </div>
            </div>
          <Toaster />
        </Providers>
      </body>
    </html>
  );
}
