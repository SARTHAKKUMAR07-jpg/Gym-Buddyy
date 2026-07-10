import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";
import { getCurrentUser, getUserRoles, db } from "@/lib/firebase";
import { doc, getDoc, collection, query, where, getDocs, limit } from "firebase/firestore";

export const Route = createFileRoute("/trainer")({
  ssr: false,
  beforeLoad: async ({ location }) => {
    // If going to login page, bypass auth guards
    if (location.pathname === "/trainer/login") {
      return;
    }

    const user = await getCurrentUser();
    if (!user) {
      throw redirect({ to: "/trainer/login" });
    }

    // Fetch user roles from Firestore
    let roleList: string[] = [];
    try {
      const roles = await getUserRoles(user.uid);
      roleList = (roles ?? []).map((r) => r.role);
    } catch (err) {
      console.warn("Failed to check roles:", err);
    }

    if (!roleList.includes("trainer")) {
      throw redirect({ to: "/trainer/login", search: { error: "not_a_trainer" } });
    }

    // Verify trainer profile status – try UID first, then email fallback
    try {
      let trainerData: any = null;
      const snap = await getDoc(doc(db, "trainers", user.uid));
      if (snap.exists()) {
        trainerData = snap.data();
      } else if (user.email) {
        const q = query(collection(db, "trainers"), where("email", "==", user.email), limit(1));
        const qSnap = await getDocs(q);
        if (!qSnap.empty) {
          trainerData = qSnap.docs[0].data();
        }
      }

      if (!trainerData) {
        throw redirect({ to: "/trainer/login", search: { error: "no_profile" } });
      }
      if (trainerData.status?.toUpperCase() !== "VERIFIED") {
        throw redirect({ to: "/trainer/login", search: { error: "unapproved" } });
      }
    } catch (e: any) {
      if (e.redirect) throw e;
      throw redirect({ to: "/trainer/login", search: { error: "unapproved" } });
    }

    return { trainerId: user.uid, email: user.email };
  },
  component: () => <Outlet />,
});
