import type { Metadata } from 'next';
import { Montserrat } from 'next/font/google';
import './globals.css';
import React, { Suspense } from 'react';
import { ConfigProvider } from 'antd';

const montserrat = Montserrat({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'Gama - Aviso de robo',
  description: 'Portal de siniestros y seguros / Aviso de robo',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" data-theme="mytheme">
        <ConfigProvider
          theme={{
            token: {
              colorPrimary: '#FF5F00',
            },
            components: {
              Input: {
                addonBg: '#FF5F00',
              },
            },
          }}>
          <body className={montserrat.className}><Suspense>{children}</Suspense></body>
        </ConfigProvider>
    </html>
  );
}
