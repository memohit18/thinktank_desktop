import DesignShell from '@/components/design/DesignShell';

export default function DesignLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <DesignShell>{children}</DesignShell>;
}
