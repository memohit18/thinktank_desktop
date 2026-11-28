import DesignBoardPage from '@/components/design/whiteboard/DesignBoardPage';

type DesignBoardRouteProps = {
  params: Promise<{ id: string }>;
};

export default async function DesignBoardRoute({
  params,
}: DesignBoardRouteProps) {
  const { id } = await params;
  return <DesignBoardPage designId={id} />;
}
