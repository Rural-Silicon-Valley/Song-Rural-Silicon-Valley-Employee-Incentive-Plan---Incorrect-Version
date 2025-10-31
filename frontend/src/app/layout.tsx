import type { Metadata } from 'next';
import './globals.css';
import { Providers } from './providers';
import { Header } from './navigation/header';

export const metadata: Metadata = {
  title: 'Village Silicon Employee Hub',
  description: '内部激励与学习平台',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="zh-CN">
      <body>
        <Providers>
          <Header />
          {children}
        </Providers>
      </body>
    </html>
  );
}
