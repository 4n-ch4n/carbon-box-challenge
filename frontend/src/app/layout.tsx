import type { Metadata } from 'next';

import { Layout } from '@/shared/components/Layout';

import '../styles/globals.css';
import { Providers } from './providers';

export const metadata: Metadata = {
  title: 'CarbonBox — Procesamiento de documentos',
  description: 'Sistema de procesamiento asincrono de documentos CSV de actividad.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}): React.JSX.Element {
  return (
    <html lang="es">
      <body>
        <Providers>
          <Layout>{children}</Layout>
        </Providers>
      </body>
    </html>
  );
}
