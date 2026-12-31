import type { Metadata } from 'next';
import DesignShell from '@/components/design/DesignShell';

export const metadata: Metadata = { title: 'Design — Veyron' };

export default function DesignLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <DesignShell>{children}</DesignShell>;
}
