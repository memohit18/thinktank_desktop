import type { Metadata } from 'next';
import CodeModuleGate from '@/components/code/CodeModuleGate';

export const metadata: Metadata = { title: 'Coding Challenges — Veyron' };

export default function CodeLayout({ children }: { children: React.ReactNode }) {
  return <CodeModuleGate>{children}</CodeModuleGate>;
}
