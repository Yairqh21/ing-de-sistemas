import { LoaderGlobal } from "@/components/common/Loaders/LoaderGlobal";
import { useMeQuery } from "@/features/auth/hooks/useAuthQueries";

const FullScreenLoader = () => (
  <div className="flex items-center justify-center h-screen">
    {/* <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-b-4 border-primary" /> */}
    <LoaderGlobal/>
  </div>
);

export const AuthBootstrap = ({ children }: { children: React.ReactNode }) => {
  const { isPending } = useMeQuery();

  if (isPending) {
    return <FullScreenLoader />;
  }

  return <>{children}</>;
};
