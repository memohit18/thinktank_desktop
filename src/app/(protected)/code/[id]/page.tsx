import { notFound } from 'next/navigation';
import { LazyCodeSolveLoader } from '@/lib/lazy/pages';

type CodeSolvePageProps = {
  params: Promise<{ id: string }>;
};

export default async function CodeSolvePage({ params }: CodeSolvePageProps) {
  const { id } = await params;

  if (!/^\d+$/.test(id)) {
    notFound();
  }

  return <LazyCodeSolveLoader questionId={Number(id)} />;
}
