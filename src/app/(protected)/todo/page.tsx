import type { Metadata } from 'next';
import TodoPage from '@/components/todos/TodoPage';

export const metadata: Metadata = { title: 'Todo — Veyron' };

export default function Page() {
  return <TodoPage />;
}
