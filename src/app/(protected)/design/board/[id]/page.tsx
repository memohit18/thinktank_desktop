import { LazyDesignBoardPage } from '@/lib/lazy/pages';

type DesignBoardRouteProps = {
  params: Promise<{ id: string }>;
};

export default async function DesignBoardRoute({
  params,
}: DesignBoardRouteProps) {
  const { id } = await params;
  return <LazyDesignBoardPage designId={id} />;
}
