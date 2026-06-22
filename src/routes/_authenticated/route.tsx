import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";
import { getCurrentUser } from "@/lib/firebase";

export const Route = createFileRoute("/_authenticated")({
  ssr: false,
  beforeLoad: async () => {
    const user = await getCurrentUser();
    if (!user) {
      throw redirect({ to: "/auth" });
    }
    // Mix in id to maintain backward compatibility with components expecting user.id
    const userWithId = Object.assign(user, { id: user.uid });
    return { user: userWithId };
  },
  component: () => <Outlet />,
});
