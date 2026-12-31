import type { Metadata } from 'next';

export const metadata: Metadata = { title: 'Career — Veyron' };

export default function CareerLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
