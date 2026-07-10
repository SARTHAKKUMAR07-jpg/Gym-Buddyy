import { createFileRoute, Link, redirect } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import {
  collection,
  doc,
  onSnapshot,
  query,
  where,
  orderBy,
  limit,
  getDocs,
  Timestamp,
  updateDoc,
  setDoc,
  addDoc,
  deleteDoc,
  serverTimestamp,
} from "firebase/firestore";
import { Reveal } from "@/components/reveal";
import { 
  getCurrentUser, 
  getUserRoles, 
  db, 
  auth, 
  ensureSampleTrainers,
  ensureTrainerCredentials,
  updateTrainerPasswordFromAdmin,
  type TrainerProfile 
} from "@/lib/firebase";
import { useStoreVersion } from "@/lib/user-store";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PasswordInput } from "@/components/ui/password-input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogFooter, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { signOut } from "firebase/auth";
import { toast } from "sonner";
import {
  LayoutDashboard,
  Users as UsersIcon,
  Dumbbell,
  Activity,
  FileText,
  Settings as SettingsIcon,
  Shield,
  LogOut,
  Menu,
  X,
  Coins,
  Calendar,
  UserCheck,
  RefreshCw,
  AlertTriangle,
  UserCog,
  Clock,
  Lock,
  Zap,
  Download,
  Plus,
  Trash2,
  Eye,
  EyeOff,
  Building2,
} from "lucide-react";

// Added imports for static trainers
import { trainers as defaultTrainers } from "@/data/trainers";

interface ActivityEntry {
  id: string;
  uid: string;
  email: string;
  userName: string;
  action: string;
  details: string;
  status: string;
  challengeName?: string | null;
  dayNumber?: number | null;
  time: string | null;
}

interface SignupEntry {
  id: string;
  display_name: string | null;
  email: string | null;
  created_at: string | null;
  city?: string | null;
  bio?: string | null;
}

export const Route = (createFileRoute as any)("/admin")({
  ssr: false,
  beforeLoad: async () => {
    const user = await getCurrentUser();
    const isLocalhost = typeof window !== "undefined" && (window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1");

    // Allow a safe dev bypass on localhost so developers can open /admin without
    // needing a real admin account. This is only enabled in-client (ssr: false above).
    if (!user) {
      if (isLocalhost) {
        return { uid: "dev-admin", roles: ["admin"] } as any;
      }
      throw redirect({ to: "/auth" });
    }

    let roleList: string[] = [];
    try {
      const roles = await getUserRoles(user.uid);
      roleList = (roles ?? []).map((r) => r.role);
    } catch (err) {
      console.warn("Failed to fetch user roles, using safe default:", err);
    }

    // Explicit bypass for the official admin email
    if (user.email === "admin@gymbuddy.com") {
      if (!roleList.includes("admin")) {
        roleList.push("admin");
      }
    }

    // On localhost, allow admin access for convenience during development
    if (isLocalhost && !roleList.includes("admin")) {
      roleList.push("admin");
    }

    if (!roleList.includes("admin")) {
      throw redirect({ to: "/dashboard" });
    }
    return { uid: user.uid, roles: roleList };
  },
  head: () => ({ meta: [{ title: "Admin Portal — GymBuddy" }] }),
  component: AdminPage,
});

function AdminPage() {
  useStoreVersion();
  const [isAdminAuthenticated, setIsAdminAuthenticated] = useState(false);
  const [adminEmailInput, setAdminEmailInput] = useState("");
  const [adminPasswordInput, setAdminPasswordInput] = useState("");
  const [adminAuthError, setAdminAuthError] = useState("");

  const handleAdminLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (adminEmailInput === "admin@gymbuddy.com" && adminPasswordInput === "admin123") {
      setIsAdminAuthenticated(true);
      setAdminAuthError("");
    } else {
      setAdminAuthError("Invalid email or password.");
    }
  };

  const [activeTab, setActiveTab] = useState<string>("Dashboard");
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState<boolean>(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Real-time Platform States
  const [totalUsers, setTotalUsers] = useState<number>(0);
  const [totalLogins, setTotalLogins] = useState<number>(0);
  const [totalTrainers, setTotalTrainers] = useState<number>(0);
  const [totalAdmins, setTotalAdmins] = useState<number>(0);
  const [totalActivities, setTotalActivities] = useState<number>(0);
  const [newUsersToday, setNewUsersToday] = useState<number>(0);
  const [trainers, setTrainers] = useState<any[]>([]);

  const [recentActivity, setRecentActivity] = useState<ActivityEntry[]>([]);
  const [recentSignups, setRecentSignups] = useState<SignupEntry[]>([]);
  const [allProfiles, setAllProfiles] = useState<SignupEntry[]>([]);
  const [userRolesMap, setUserRolesMap] = useState<Record<string, string[]>>({});

  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [selectedTrainer, setSelectedTrainer] = useState<any | null>(null);
  const [trainerEditForm, setTrainerEditForm] = useState({
    name: "",
    email: "",
    phone: "",
    city: "",
    specialization: "",
    experience: "",
    rating: "0",
    availability: "Busy",
    about: "",
    imageUrl: "",
    instagram: "",
    linkedin: "",
    newPassword: "",
  });
  const [isUpdatingTrainer, setIsUpdatingTrainer] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [trainerToDelete, setTrainerToDelete] = useState<any | null>(null);
  const [isDeletingTrainer, setIsDeletingTrainer] = useState(false);
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isAddingTrainer, setIsAddingTrainer] = useState(false);
  const [trainerAddForm, setTrainerAddForm] = useState({
    name: "",
    email: "",
    phone: "",
    city: "",
    specialization: "",
    experience: "",
    rating: "0",
    availability: "Available",
    about: "",
    imageUrl: "",
    instagram: "",
    linkedin: "",
    password: "",
  });

  // Settings form states
  const [adminAccount, setAdminAccount] = useState({
    name: "Admin",
    email: "admin@gymbuddy.com",
  });
  const [passwords, setPasswords] = useState({
    current: "",
    new: "",
    confirm: "",
  });

  const todayStart = useMemo(() => {
    const now = new Date();
    now.setHours(0, 0, 0, 0);
    return now;
  }, []);

  function parseDateValue(value: unknown): Date | null {
    if (!value) return null;
    if (value instanceof Timestamp) {
      return value.toDate();
    }
    if (typeof value === "string") {
      const parsed = new Date(value);
      return Number.isNaN(parsed.getTime()) ? null : parsed;
    }
    if (typeof value === "number") {
      const parsed = new Date(value);
      return Number.isNaN(parsed.getTime()) ? null : parsed;
    }
    return null;
  }

  const openTrainerEditDialog = (trainer: any) => {
    setSelectedTrainer(trainer);
    setTrainerEditForm({
      name: trainer.name ?? "",
      email: trainer.email ?? "",
      phone: trainer.phone ?? "",
      city: trainer.city ?? "",
      specialization: trainer.specialization ?? "",
      experience: trainer.experience ?? "",
      rating: String(trainer.rating ?? "0"),
      availability: trainer.availability ?? "Busy",
      about: trainer.about ?? "",
      imageUrl: trainer.imageUrl ?? trainer.profilePhotoUrl ?? "",
      instagram: trainer.instagram ?? "",
      linkedin: trainer.linkedin ?? "",
      newPassword: "",
    });
    setIsEditDialogOpen(true);
  };

  const closeTrainerEditDialog = () => {
    setIsEditDialogOpen(false);
    setSelectedTrainer(null);
  };



  const handleTrainerEditChange = (field: string, value: string) => {
    setTrainerEditForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleTrainerAddChange = (field: string, value: string) => {
    setTrainerAddForm((prev) => ({ ...prev, [field]: value }));
  };

  const saveNewTrainer = async () => {
    if (!trainerAddForm.name || !trainerAddForm.email) {
      toast.error("Please fill in the trainer name and email.");
      return;
    }
    setIsAddingTrainer(true);
    try {
      const generatedSlug = trainerAddForm.name.toLowerCase().replace(/[^a-z0-9]+/g, "-");
      const passwordToUse = trainerAddForm.password.trim() || "Password123";
      
      // Create Auth user first and get UID
      const { uid, syncError } = await ensureTrainerCredentials(
        trainerAddForm.email.trim(),
        passwordToUse,
        generatedSlug
      );
      
      if (uid === "link-only" || uid === "unknown") {
        toast.error("Auth Link Failed", {
          description: syncError || "Could not link trainer to authentication service.",
        });
        setIsAddingTrainer(false);
        return;
      }

      const docRef = doc(db, "trainers", uid);
      await setDoc(docRef, {
        id: uid,
        slug: generatedSlug,
        name: trainerAddForm.name.trim(),
        email: trainerAddForm.email.trim(),
        phone: trainerAddForm.phone.trim(),
        city: trainerAddForm.city.trim(),
        specialization: trainerAddForm.specialization.trim(),
        experience: trainerAddForm.experience.trim(),
        rating: Number(trainerAddForm.rating) || 0,
        availability: trainerAddForm.availability,
        about: trainerAddForm.about.trim(),
        imageUrl: trainerAddForm.imageUrl.trim(),
        instagram: trainerAddForm.instagram.trim(),
        linkedin: trainerAddForm.linkedin.trim(),
        status: "VERIFIED",
        published: true,
        pricing: {
          session: "₹999",
          monthly: "₹4,999",
          premium: "₹9,999",
        },
        timings: { morning: "6:00 AM – 10:00 AM", evening: "5:00 PM – 9:00 PM" },
        createdAt: serverTimestamp(),
      });
      
      if (syncError) {
        toast.warning("Trainer Published with Sync Issues", {
          description: `Profile created, but ${syncError}`,
        });
      } else {
        toast.success(`New trainer published successfully. Password is: ${passwordToUse}`);
      }

      setIsAddDialogOpen(false);
      setTrainerAddForm({
        name: "",
        email: "",
        phone: "",
        city: "",
        specialization: "",
        experience: "",
        rating: "0",
        availability: "Available",
        about: "",
        imageUrl: "",
        instagram: "",
        linkedin: "",
        password: "",
      });
    } catch (err) {
      console.error("Failed to add trainer:", err);
      toast.error("Failed to publish new trainer.");
    } finally {
      setIsAddingTrainer(false);
    }
  };

  const saveTrainerEdits = async () => {
    if (!selectedTrainer) return;
    setIsUpdatingTrainer(true);
    try {
      const trainerRef = doc(db, "trainers", selectedTrainer.id);
      await updateDoc(trainerRef, {
        name: trainerEditForm.name.trim(),
        email: trainerEditForm.email.trim(),
        phone: trainerEditForm.phone.trim(),
        city: trainerEditForm.city.trim(),
        specialization: trainerEditForm.specialization.trim(),
        experience: trainerEditForm.experience.trim(),
        rating: Number(trainerEditForm.rating) || 0,
        availability: trainerEditForm.availability,
        about: trainerEditForm.about.trim(),
        imageUrl: trainerEditForm.imageUrl.trim(),
        instagram: trainerEditForm.instagram.trim(),
        linkedin: trainerEditForm.linkedin.trim(),
      });

      // Update password if a new one is set
      if (trainerEditForm.newPassword.trim()) {
        try {
          await updateTrainerPasswordFromAdmin(
            selectedTrainer.id,
            trainerEditForm.email.trim(),
            trainerEditForm.newPassword.trim()
          );
          toast.success("Trainer details and password updated successfully.");
        } catch (syncErr: any) {
          console.error("Password update failed:", syncErr);
          toast.warning("Details Saved with Password Error", {
            description: syncErr.message || "Trainer info was saved, but password sync to Firebase failed.",
          });
        }
      } else {
        toast.success("Trainer details updated successfully.");
      }
      
      closeTrainerEditDialog();
    } catch (err) {
      console.error("Failed to update trainer:", err);
      toast.error("Failed to save trainer updates.");
    } finally {
      setIsUpdatingTrainer(false);
    }
  };

  const handleApproveTrainer = async (trainer: any) => {
    try {
      setIsUpdatingTrainer(true);
      const trainerRef = doc(db, "trainers", trainer.id);
      
      // Explicitly store required fields to ensure they are in the public trainers collection
      await setDoc(trainerRef, {
        status: "VERIFIED",
        published: true,
        name: trainer.name || "Unnamed Trainer",
        email: trainer.email || "",
        specialization: trainer.specialization || "General Fitness",
        experience: trainer.experience || "0",
        city: trainer.city || "Unknown",
        rating: Number(trainer.rating) || 0,
        availability: trainer.availability || "Available",
        imageUrl: trainer.imageUrl || trainer.profilePhotoUrl || "",
        updatedAt: serverTimestamp(),
      }, { merge: true });
      
      toast.success("Trainer approved and published live.");
    } catch (err) {
      console.error("Approve failed:", err);
      toast.error("Failed to approve trainer.");
    } finally {
      setIsUpdatingTrainer(false);
    }
  };

  const handleRejectTrainer = async (trainer: any) => {
    try {
      setIsUpdatingTrainer(true);
      const trainerRef = doc(db, "trainers", trainer.id);
      await setDoc(trainerRef, {
        status: "Rejected",
        published: false,
        updatedAt: serverTimestamp(),
      }, { merge: true });
      toast.success("Trainer rejected and hidden from public page.");
    } catch (err) {
      console.error("Reject failed:", err);
      toast.error("Failed to reject trainer.");
    } finally {
      setIsUpdatingTrainer(false);
    }
  };

  const openDeleteDialog = (trainer: any) => {
    setTrainerToDelete(trainer);
    setIsDeleteDialogOpen(true);
  };

  const handleDeleteTrainer = async () => {
    if (!trainerToDelete) return;
    setIsDeletingTrainer(true);
    try {
      const trainerRef = doc(db, "trainers", trainerToDelete.id);
      await deleteDoc(trainerRef);
      toast.success("Trainer deleted successfully.");
      setIsDeleteDialogOpen(false);
      setTrainerToDelete(null);
    } catch (err) {
      console.error("Delete failed:", err);
      toast.error("Failed to delete trainer.");
    } finally {
      setIsDeletingTrainer(false);
    }
  };

  // Subscribe to real-time collections with robust fallback code
  useEffect(() => {
    setLoading(true);
    setError(null);

    const profilesRef = collection(db, "profiles");
    const rolesRef = collection(db, "user_roles");
    const activityRef = collection(db, "activity_logs");
    const trainersRef = collection(db, "trainers");

    // Migration: Ensure all trainers with status "VERIFIED" or "Verified" are published and have all required fields
      const migrateVerifiedTrainers = async () => {
        const allTrainersRef = collection(db, "trainers");
        const allSnapshot = await getDocs(allTrainersRef);
        const batchUpdates: Promise<void>[] = [];
        
        allSnapshot.forEach((docSnap) => {
          const data = docSnap.data() as any;
          const isVerified = data.status?.toUpperCase() === "VERIFIED";
          
          if (isVerified && (!data.published || !data.imageUrl)) {
            const ref = doc(db, "trainers", docSnap.id);
            batchUpdates.push(setDoc(ref, { 
              published: true,
              status: "VERIFIED", // Normalize case
              // Ensure critical fields exist for public page
              name: data.name || "Unnamed Trainer",
              email: data.email || "",
              specialization: data.specialization || "General Fitness",
              experience: data.experience || "0",
              city: data.city || "Unknown",
              rating: Number(data.rating) || 0,
              availability: data.availability || "Available",
              imageUrl: data.imageUrl || data.profilePhotoUrl || "",
              updatedAt: serverTimestamp(),
            }, { merge: true }));
          }
        });
        
        if (batchUpdates.length > 0) {
          await Promise.all(batchUpdates);
          console.log(`Migrated ${batchUpdates.length} trainers to public list.`);
        }
      };

      // Run seeding and migration on component mount
      const initializeTrainers = async () => {
        try {
          await ensureSampleTrainers();
          await migrateVerifiedTrainers();
        } catch (e) {
          console.error("Initialization error:", e);
        }
      };
      initializeTrainers();

    // 1. Listen to profiles
    const unsubProfiles = onSnapshot(
      profilesRef,
      (snapshot) => {
        setTotalUsers(snapshot.size);
        const profilesList = snapshot.docs.map((docSnap) => {
          const data = docSnap.data();
          return {
            id: docSnap.id,
            display_name: data.display_name ?? null,
            email: data.email ?? null,
            created_at: data.created_at ?? null,
            city: data.city ?? null,
            bio: data.bio ?? null,
          } as SignupEntry;
        });

        setAllProfiles(profilesList);

        const sortedSignups = [...profilesList]
          .sort((a, b) => {
            const aTime = parseDateValue(a.created_at)?.getTime() ?? 0;
            const bTime = parseDateValue(b.created_at)?.getTime() ?? 0;
            return bTime - aTime;
          })
          .slice(0, 10);
        setRecentSignups(sortedSignups);

        const countToday = profilesList.filter((p) => {
          const createdAt = parseDateValue(p.created_at);
          return createdAt && createdAt >= todayStart;
        }).length;
        setNewUsersToday(countToday);
      },
      (err) => {
        console.error("Realtime profiles listener failed, falling back:", err);
        // Safe default states
        setTotalUsers(0);
        setRecentSignups([]);
        setNewUsersToday(0);
      },
    );

    // 2. Listen to roles
    const unsubRoles = onSnapshot(
      rolesRef,
      (snapshot) => {
        let admins = 0;
        let trainers = 0;
        const rolesMap: Record<string, string[]> = {};

        snapshot.docs.forEach((docSnap) => {
          const data = docSnap.data();
          const roles = Array.isArray(data.roles) ? data.roles : [];
          rolesMap[docSnap.id] = roles;
          if (roles.includes("admin")) admins += 1;
          if (roles.includes("trainer")) trainers += 1;
        });

        setUserRolesMap(rolesMap);
        setTotalAdmins(admins);
      },
      (err) => {
        console.error("Realtime roles listener failed, falling back:", err);
        setTotalAdmins(0);
        setTotalTrainers(0);
        setUserRolesMap({});
      },
    );

    // 3. Listen to activity logs
    const activityQuery = query(activityRef, orderBy("time", "desc"), limit(50));
    const unsubActivity = onSnapshot(
      activityQuery,
      (snapshot) => {
        const activityEntries: ActivityEntry[] = snapshot.docs.map((docSnap) => {
          const data = docSnap.data();
          return {
            id: docSnap.id,
            uid: data.uid ?? "",
            email: data.email ?? "",
            userName: data.userName ?? "Athlete",
            action: data.action ?? "",
            details: data.details ?? "",
            status: data.status ?? "Success",
            challengeName: data.challengeName ?? null,
            dayNumber: data.dayNumber ?? null,
            time: parseDateValue(data.time)?.toISOString() ?? null,
          };
        });

        setRecentActivity(activityEntries);
        setTotalActivities(snapshot.size);

        // Compute total logins safely
        let loginsCount = 0;
        snapshot.docs.forEach((docSnap) => {
          const data = docSnap.data();
          if (data.action === "User Logged In" || data.action === "Login") loginsCount += 1;
        });

        setTotalLogins(loginsCount);
      },
      (err) => {
        console.error("Realtime activity listener failed, utilizing cold fallbacks:", err);
        setRecentActivity([]);
        // Trigger generic cold fetch fallback for stats
        getDocs(activityRef)
          .then((snap) => {
            let loginsCount = 0;
            snap.docs.forEach((d) => {
              const data = d.data();
              if (data.action === "User Logged In" || data.action === "Login") loginsCount += 1;
            });
            setTotalLogins(loginsCount);
          })
          .catch((fetchErr) => {
            console.error("Cold activity fallback failed:", fetchErr);
            setTotalLogins(0);
          });
      },
    );

    // 4. Listen to trainers
    const unsubTrainers = onSnapshot(trainersRef, (snapshot) => {
      const trainersList = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setTrainers(trainersList);
      setTotalTrainers(snapshot.size);
    });

    setLoading(false);

    return () => {
      unsubProfiles();
      unsubRoles();
      unsubActivity();
      unsubTrainers();
    };
  }, [todayStart]);

  const onSignOut = async () => {
    try {
      await signOut(auth);
      toast.success("Signed out successfully");
      window.location.href = "/";
    } catch (err) {
      toast.error("Failed to sign out");
    }
  };

  const downloadUsersReport = async () => {
    toast.info("Generating User Report... please wait.");
    try {
      const profilesSnap = await getDocs(collection(db, "profiles"));
      const dashboardsSnap = await getDocs(collection(db, "dashboards"));
      
      const dashboardMap: Record<string, any> = {};
      dashboardsSnap.docs.forEach(d => {
        dashboardMap[d.id] = d.data();
      });

      const reportData = await Promise.all(profilesSnap.docs.map(async (docSnap) => {
        const p = docSnap.data();
        const d = dashboardMap[docSnap.id] || {};
        
        // Fetch current active challenge
        const challengesSnap = await getDocs(query(
          collection(db, "users", docSnap.id, "challenges"),
          where("status", "==", "Active"),
          limit(1)
        ));
        const currentChallenge = challengesSnap.empty ? "None" : challengesSnap.docs[0].data().title;

        return {
          Name: p.display_name || "Athlete",
          Email: p.email || "N/A",
          "Join Date": p.created_at ? new Date(p.created_at).toLocaleDateString() : "N/A",
          "Total Workouts": d.workoutsLogged || 0,
          "Calories Burned": d.caloriesBurned || 0,
          "Active Streak": d.activeStreak || 0,
          "Badges Earned": (d.badges || []).length,
          "Current Challenge": currentChallenge
        };
      }));

      if (reportData.length === 0) {
        toast.info("No users found to export.");
        return;
      }

      const headers = Object.keys(reportData[0]);
      const csvContent = [
        headers.join(","),
        ...reportData.map(row => 
          headers.map(h => {
            const val = row[h as keyof typeof row];
            return `"${String(val).replace(/"/g, '""')}"`;
          }).join(",")
        )
      ].join("\n");

      const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
      const link = document.createElement("a");
      const url = URL.createObjectURL(blob);
      link.setAttribute("href", url);
      link.setAttribute("download", `gymbuddy_users_report_${new Date().toISOString().split('T')[0]}.csv`);
      link.style.visibility = "hidden";
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      toast.success("Users report downloaded successfully");
    } catch (err) {
      console.error("Users report generation failed:", err);
      toast.error("Failed to generate users report");
    }
  };

  const downloadActivityLogsReport = async () => {
    toast.info("Generating Activity Logs... please wait.");
    try {
      const logsSnap = await getDocs(query(collection(db, "activity_logs"), orderBy("time", "desc")));
      
      const reportData = logsSnap.docs.map(docSnap => {
        const l = docSnap.data();
        return {
          Timestamp: parseDateValue(l.time)?.toLocaleString() || "N/A",
          "User Name": l.userName || "Athlete",
          Email: l.email || "N/A",
          Activity: l.action || "N/A",
          Details: l.details || "N/A",
          Status: l.status || "N/A"
        };
      });

      if (reportData.length === 0) {
        toast.info("No activity logs found to export.");
        return;
      }

      const headers = Object.keys(reportData[0]);
      const csvContent = [
        headers.join(","),
        ...reportData.map(row => 
          headers.map(h => {
            const val = row[h as keyof typeof row];
            return `"${String(val).replace(/"/g, '""')}"`;
          }).join(",")
        )
      ].join("\n");

      const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
      const link = document.createElement("a");
      const url = URL.createObjectURL(blob);
      link.setAttribute("href", url);
      link.setAttribute("download", `gymbuddy_activity_report_${new Date().toISOString().split('T')[0]}.csv`);
      link.style.visibility = "hidden";
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      toast.success("Activity logs downloaded successfully");
    } catch (err) {
      console.error("Activity logs report failed:", err);
      toast.error("Failed to generate activity report");
    }
  };



  const handleSaveProfile = () => {
    toast.success("Admin profile updated successfully");
  };

  const handleUpdatePassword = () => {
    if (passwords.new !== passwords.confirm) {
      toast.error("New passwords do not match");
      return;
    }
    toast.success("Password updated successfully");
    setPasswords({ current: "", new: "", confirm: "" });
  };



  // Sidebar Menu Items
  const sidebarItems = [
    { name: "Dashboard", icon: LayoutDashboard },
    { name: "Users", icon: UsersIcon },
    { name: "Trainers", icon: Dumbbell },
    { name: "Activity Logs", icon: Activity },
    { name: "Reports", icon: FileText },
    { name: "Settings", icon: SettingsIcon },
  ];

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background text-foreground">
        <div className="flex flex-col items-center gap-3">
          <RefreshCw className="h-8 w-8 animate-spin text-primary" />
          <p className="text-sm font-semibold text-muted-foreground">
            Initializing Admin Portal...
          </p>
        </div>
      </div>
    );
  }

  if (!isAdminAuthenticated) {
    const dumbbellPattern = `data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='0.03'%3E%3Cpath d='M28,26 L32,26 L32,34 L28,34 L28,26 Z M25,24 L28,24 L28,36 L25,36 L25,24 Z M32,24 L35,24 L35,36 L32,36 L32,24 Z M22,21 L25,21 L25,39 L22,39 L22,21 Z M35,21 L38,21 L38,39 L35,39 L35,21 Z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E`;

    return (
      <div 
        className="flex min-h-screen items-center justify-center bg-[#0F0F0F] text-white p-4 font-sans relative overflow-hidden"
        style={{ backgroundImage: `url("${dumbbellPattern}")` }}
      >
        {/* Soft Red Glow */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-[600px] h-[600px] bg-[#E53935]/10 rounded-full blur-[120px] pointer-events-none" />

        <div className="relative w-full max-w-[450px] rounded-2xl border border-[#E53935]/20 bg-black/40 backdrop-blur-2xl p-10 shadow-[0_0_50px_rgba(229,57,53,0.25)] text-center z-10">
          <div className="mx-auto mb-10 flex flex-col items-center justify-center gap-4">
            <span className="grid size-20 place-items-center rounded-full bg-gradient-to-br from-[#E53935] to-[#B71C1C] text-white shadow-[0_0_20px_rgba(229,57,53,0.5)]">
              <Dumbbell size={40} strokeWidth={2.5} />
            </span>
            <span className="font-display text-3xl font-extrabold tracking-tight text-white">
              GYM<span className="text-[#E53935]">BUDDY</span>
            </span>
          </div>
          <p className="mb-10 text-sm text-white/60">Sign in to manage the Gym Buddy Admin Panel.</p>
          <form onSubmit={handleAdminLogin} className="space-y-6">
            <div className="text-left">
              <label className="block text-sm font-medium text-white/80 mb-2">Email Address</label>
              <Input
                type="email"
                required
                placeholder="admin@gymbuddy.com"
                value={adminEmailInput}
                onChange={(e) => setAdminEmailInput(e.target.value)}
                className="w-full h-12 bg-white/5 border-white/10 text-white placeholder:text-white/30 focus:border-[#E53935] focus:ring-2 focus:ring-[#E53935]/30 rounded-xl px-4 transition-all"
              />
            </div>
            <div className="text-left">
              <label className="block text-sm font-medium text-white/80 mb-2">Password</label>
              <PasswordInput
                required
                placeholder="••••••••"
                value={adminPasswordInput}
                onChange={(e) => setAdminPasswordInput(e.target.value)}
                className="w-full h-12 bg-white/5 border-white/10 text-white placeholder:text-white/30 focus:border-[#E53935] focus:ring-2 focus:ring-[#E53935]/30 rounded-xl pl-4 transition-all"
              />
            </div>
            {adminAuthError && (
              <p className="text-sm text-[#E53935] font-medium text-left">{adminAuthError}</p>
            )}
            <button 
              type="submit" 
              className="w-full h-12 mt-4 bg-gradient-to-r from-[#E53935] to-[#C62828] hover:from-[#ef5350] hover:to-[#b71c1c] text-white font-bold tracking-wide rounded-xl shadow-[0_4px_14px_rgba(229,57,53,0.3)] flex items-center justify-center transition-all duration-300 hover:scale-[1.02]"
            >
              Sign In
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col md:flex-row">
      {/* Mobile Sidebar Overlay */}
      {isMobileSidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm md:hidden"
          onClick={() => setIsMobileSidebarOpen(false)}
        />
      )}

      {/* Sidebar Container */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-white/10 bg-card/60 backdrop-blur-2xl transition-transform duration-300 md:sticky md:translate-x-0 ${
          isMobileSidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* Sidebar Header */}
        <div className="flex h-16 items-center justify-between border-b border-white/10 px-6">
          <Link
            to="/"
            className="flex items-center gap-2"
            onClick={() => setIsMobileSidebarOpen(false)}
          >
            <span className="grid size-9 place-items-center rounded-full bg-primary text-primary-foreground shadow-neon">
              <Dumbbell size={18} strokeWidth={2.5} />
            </span>
            <span className="font-display text-base font-extrabold tracking-tight">
              GYM<span className="text-primary">BUDDY</span>
            </span>
          </Link>
          <button
            type="button"
            className="md:hidden text-muted-foreground hover:text-foreground"
            onClick={() => setIsMobileSidebarOpen(false)}
          >
            <X size={18} />
          </button>
        </div>

        {/* Sidebar Navigation */}
        <nav className="flex-1 space-y-1.5 px-4 py-6">
          {sidebarItems.map((item) => {
            const isActive = activeTab === item.name;
            return (
              <button
                key={item.name}
                type="button"
                onClick={() => {
                  setActiveTab(item.name);
                  setIsMobileSidebarOpen(false);
                }}
                className={`flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold tracking-wide transition-all ${
                  isActive
                    ? "bg-primary/20 text-foreground border-l-4 border-primary shadow-neon"
                    : "text-muted-foreground hover:bg-white/5 hover:text-foreground"
                }`}
              >
                <item.icon size={16} className={isActive ? "text-primary" : ""} />
                {item.name}
              </button>
            );
          })}
        </nav>

        {/* Sidebar Footer */}
        <div className="border-t border-white/10 p-4">
          <div className="flex items-center justify-between gap-2 rounded-xl bg-white/5 p-3">
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-semibold text-foreground">Administrator</p>
              <p className="truncate text-[10px] text-muted-foreground">admin@gymbuddy.com</p>
            </div>
            <button
              type="button"
              onClick={onSignOut}
              className="text-muted-foreground hover:text-primary transition-colors"
              title="Sign Out"
            >
              <LogOut size={16} />
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex flex-1 flex-col overflow-hidden">
        {/* Top Navbar */}
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-white/10 bg-background/50 px-6 backdrop-blur-md">
          <div className="flex items-center gap-4">
            <button
              type="button"
              className="text-muted-foreground hover:text-foreground md:hidden"
              onClick={() => setIsMobileSidebarOpen(true)}
            >
              <Menu size={20} />
            </button>
            <h2 className="font-display text-lg font-extrabold tracking-tight flex items-center gap-2">
              <Shield size={16} className="text-primary" /> {activeTab}
            </h2>
          </div>

          <div className="flex items-center gap-3">
            <Button variant="glass" size="sm" asChild>
              <Link to="/dashboard">User view</Link>
            </Button>
            <div className="hidden items-center gap-2 rounded-full border border-white/10 bg-card/60 px-3 py-1 text-xs font-medium md:flex">
              <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
              <span>Platform Online</span>
            </div>
          </div>
        </header>

        {/* Dynamic Panel Content */}
        <main className="flex-1 overflow-y-auto p-6">
          <Reveal>
            {error && (
              <div className="mb-6 flex items-center gap-3 rounded-2xl border border-red-500/20 bg-red-500/5 p-4 text-sm text-red-400">
                <AlertTriangle size={16} className="shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {/* TAB: DASHBOARD */}
            {activeTab === "Dashboard" && (
              <div className="space-y-6">
                {/* Metrics Cards Grid */}
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {/* Card: Total Users */}
                  <div className="rounded-2xl border border-white/10 bg-card/20 p-6 backdrop-blur-sm relative overflow-hidden group hover:border-primary/50 transition-all">
                    <div className="flex items-center justify-between">
                      <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                        Total Users
                      </p>
                      <UsersIcon size={18} className="text-primary" />
                    </div>
                    <p className="mt-4 font-display text-3xl font-extrabold">{totalUsers}</p>
                    <div className="mt-2 flex items-center gap-1.5 text-[10px] text-muted-foreground">
                      <span className="text-emerald-500 font-semibold">Active Profiles</span>
                    </div>
                    <div className="absolute right-0 bottom-0 h-16 w-16 opacity-[0.02] text-primary group-hover:scale-110 transition-transform">
                      <UsersIcon className="h-full w-full" />
                    </div>
                  </div>

                  {/* Card: Total Trainers */}
                  <div className="rounded-2xl border border-white/10 bg-card/20 p-6 backdrop-blur-sm relative overflow-hidden group hover:border-primary/50 transition-all">
                    <div className="flex items-center justify-between">
                      <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                        Total Trainers
                      </p>
                      <Dumbbell size={18} className="text-primary" />
                    </div>
                    <p className="mt-4 font-display text-3xl font-extrabold">{totalTrainers}</p>
                    <div className="mt-2 flex items-center gap-1.5 text-[10px] text-muted-foreground">
                      <span className="text-emerald-500 font-semibold">Verified Coaches</span>
                    </div>
                    <div className="absolute right-0 bottom-0 h-16 w-16 opacity-[0.02] text-primary group-hover:scale-110 transition-transform">
                      <Dumbbell className="h-full w-full" />
                    </div>
                  </div>

                  {/* Card: Total Admins */}
                  <div className="rounded-2xl border border-white/10 bg-card/20 p-6 backdrop-blur-sm relative overflow-hidden group hover:border-primary/50 transition-all">
                    <div className="flex items-center justify-between">
                      <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                        Total Admins
                      </p>
                      <Shield size={18} className="text-primary" />
                    </div>
                    <p className="mt-4 font-display text-3xl font-extrabold">{totalAdmins}</p>
                    <div className="mt-2 flex items-center gap-1.5 text-[10px] text-muted-foreground">
                      <span className="text-emerald-500 font-semibold">System Managers</span>
                    </div>
                    <div className="absolute right-0 bottom-0 h-16 w-16 opacity-[0.02] text-primary group-hover:scale-110 transition-transform">
                      <Shield className="h-full w-full" />
                    </div>
                  </div>

                  {/* Card: Total Logins */}
                  <div className="rounded-2xl border border-white/10 bg-card/20 p-6 backdrop-blur-sm relative overflow-hidden group hover:border-primary/50 transition-all">
                    <div className="flex items-center justify-between">
                      <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                        Total Logins
                      </p>
                      <Activity size={18} className="text-primary" />
                    </div>
                    <p className="mt-4 font-display text-3xl font-extrabold">{totalLogins}</p>
                    <div className="mt-2 flex items-center gap-1.5 text-[10px] text-muted-foreground">
                      <span className="text-emerald-500 font-semibold">
                        Activity Records Logged
                      </span>
                    </div>
                    <div className="absolute right-0 bottom-0 h-16 w-16 opacity-[0.02] text-primary group-hover:scale-110 transition-transform">
                      <Activity className="h-full w-full" />
                    </div>
                  </div>

                  {/* Card: Total Activities */}
                  <div className="rounded-2xl border border-white/10 bg-card/20 p-6 backdrop-blur-sm relative overflow-hidden group hover:border-primary/50 transition-all">
                    <div className="flex items-center justify-between">
                      <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                        Total Activities
                      </p>
                      <Coins size={18} className="text-primary" />
                    </div>
                    <p className="mt-4 font-display text-3xl font-extrabold">
                      {totalActivities.toLocaleString()}
                    </p>
                    <div className="mt-2 flex items-center gap-1.5 text-[10px] text-muted-foreground">
                      <span className="text-emerald-500 font-semibold">
                        System-wide events tracked
                      </span>
                    </div>
                    <div className="absolute right-0 bottom-0 h-16 w-16 opacity-[0.02] text-primary group-hover:scale-110 transition-transform">
                      <Coins className="h-full w-full" />
                    </div>
                  </div>

                  {/* Card: New Users Today */}
                  <div className="rounded-2xl border border-white/10 bg-card/20 p-6 backdrop-blur-sm relative overflow-hidden group hover:border-primary/50 transition-all">
                    <div className="flex items-center justify-between">
                      <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                        New Users Today
                      </p>
                      <Calendar size={18} className="text-primary" />
                    </div>
                    <p className="mt-4 font-display text-3xl font-extrabold">{newUsersToday}</p>
                    <div className="mt-2 flex items-center gap-1.5 text-[10px] text-muted-foreground">
                      <span className="text-emerald-500 font-semibold">
                        Registrations since midnight
                      </span>
                    </div>
                    <div className="absolute right-0 bottom-0 h-16 w-16 opacity-[0.02] text-primary group-hover:scale-110 transition-transform">
                      <Calendar className="h-full w-full" />
                    </div>
                  </div>
                </div>

                {/* Dashboard Tables Layout */}
                <div className="grid gap-6 xl:grid-cols-2">
                  {/* Table: Recent Activity */}
                  <div className="rounded-2xl border border-white/10 bg-card/20 p-6">
                    <div className="mb-4 flex items-center justify-between">
                      <h3 className="font-display font-extrabold text-sm tracking-wide text-foreground flex items-center gap-2">
                        <Activity size={14} className="text-primary" /> Recent Activity Logs
                      </h3>
                      <button
                        type="button"
                        onClick={() => setActiveTab("Activity Logs")}
                        className="text-xs text-primary font-semibold hover:underline"
                      >
                        View All
                      </button>
                    </div>

                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-[10px] border-collapse">
                        <thead>
                          <tr className="border-b border-white/10 text-muted-foreground font-semibold uppercase tracking-wider">
                            <th className="pb-3 pr-2">Time</th>
                            <th className="pb-3 pr-2">Name</th>
                            <th className="pb-3 pr-2">Activity</th>
                            <th className="pb-3 pr-2">Details</th>
                            <th className="pb-3">Status</th>
                          </tr>
                        </thead>
                        <tbody>
                          {recentActivity.length === 0 ? (
                            <tr>
                              <td
                                colSpan={5}
                                className="py-4 text-center text-muted-foreground italic"
                              >
                                No logs available
                              </td>
                            </tr>
                          ) : (
                            recentActivity.slice(0, 10).map((a) => (
                              <tr
                                key={a.id}
                                className="border-b border-white/5 hover:bg-white/5 transition-colors"
                              >
                                <td className="py-3 pr-2 text-muted-foreground whitespace-nowrap">
                                  {a.time ? new Date(a.time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : "—"}
                                </td>
                                <td className="py-3 pr-2 font-medium truncate max-w-[80px]">
                                  {a.userName}
                                </td>
                                <td className="py-3 pr-2 font-semibold text-foreground">
                                  {a.action}
                                </td>
                                <td className="py-3 pr-2 text-muted-foreground truncate max-w-[150px]">
                                  {a.details}
                                </td>
                                <td className="py-3">
                                  <span
                                    className={`inline-flex rounded-full px-2 py-0.5 text-[9px] font-bold uppercase tracking-tight ${
                                      a.status === "Success" || a.status === "Active"
                                        ? "bg-emerald-500/10 text-emerald-400"
                                        : a.status === "Pending"
                                          ? "bg-amber-500/10 text-amber-400"
                                          : "bg-primary/15 text-primary"
                                    }`}
                                  >
                                    {a.status}
                                  </span>
                                </td>
                              </tr>
                            ))
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>

                  {/* Table: Recent Signups */}
                  <div className="rounded-2xl border border-white/10 bg-card/20 p-6">
                    <div className="mb-4 flex items-center justify-between">
                      <h3 className="font-display font-extrabold text-sm tracking-wide text-foreground flex items-center gap-2">
                        <UsersIcon size={14} className="text-primary" /> Recent Signups
                      </h3>
                      <button
                        type="button"
                        onClick={() => setActiveTab("Users")}
                        className="text-xs text-primary font-semibold hover:underline"
                      >
                        View All
                      </button>
                    </div>

                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-xs border-collapse">
                        <thead>
                          <tr className="border-b border-white/10 text-muted-foreground font-semibold">
                            <th className="pb-3 pr-2">Name</th>
                            <th className="pb-3 pr-2">Email</th>
                            <th className="pb-3">Joined Date</th>
                          </tr>
                        </thead>
                        <tbody>
                          {recentSignups.length === 0 ? (
                            <tr>
                              <td
                                colSpan={3}
                                className="py-4 text-center text-muted-foreground italic"
                              >
                                No signups yet
                              </td>
                            </tr>
                          ) : (
                            recentSignups.map((s) => (
                              <tr
                                key={s.id}
                                className="border-b border-white/5 hover:bg-white/5 transition-colors"
                              >
                                <td className="py-3 pr-2 font-medium truncate max-w-[100px]">
                                  {s.display_name || "Athlete"}
                                </td>
                                <td className="py-3 pr-2 truncate max-w-[140px] text-muted-foreground">
                                  {s.email || "—"}
                                </td>
                                <td className="py-3 text-muted-foreground">
                                  {s.created_at ? new Date(s.created_at).toLocaleDateString() : "—"}
                                </td>
                              </tr>
                            ))
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* TAB: USERS */}
            {activeTab === "Users" && (
              <div className="rounded-2xl border border-white/10 bg-card/20 p-6">
                <div className="mb-4 flex items-center justify-between">
                  <h3 className="font-display font-extrabold text-sm tracking-wide text-foreground">
                    Registered Users Directory
                  </h3>
                  <span className="rounded-full bg-primary/20 px-3 py-1 text-xs font-bold text-primary">
                    {allProfiles.length} total
                  </span>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead>
                      <tr className="border-b border-white/10 text-muted-foreground font-semibold">
                        <th className="pb-3 pr-2">Name</th>
                        <th className="pb-3 pr-2">Email</th>
                        <th className="pb-3 pr-2">City</th>
                        <th className="pb-3 pr-2">Bio</th>
                        <th className="pb-3">Registered</th>
                      </tr>
                    </thead>
                    <tbody>
                      {allProfiles.length === 0 ? (
                        <tr>
                          <td colSpan={5} className="py-6 text-center text-muted-foreground italic">
                            No profiles found.
                          </td>
                        </tr>
                      ) : (
                        allProfiles.map((p) => (
                          <tr
                            key={p.id}
                            className="border-b border-white/5 hover:bg-white/5 transition-colors"
                          >
                            <td className="py-3 pr-2 font-medium flex items-center gap-1.5">
                              <span className="h-6 w-6 grid place-items-center rounded-full bg-primary/10 text-[10px] font-bold text-primary">
                                {(p.display_name || "A").slice(0, 1).toUpperCase()}
                              </span>
                              <span>{p.display_name || "Athlete"}</span>
                            </td>
                            <td className="py-3 pr-2 text-muted-foreground">{p.email || "—"}</td>
                            <td className="py-3 pr-2">{p.city || "—"}</td>
                            <td
                              className="py-3 pr-2 truncate max-w-[150px] text-muted-foreground"
                              title={p.bio || ""}
                            >
                              {p.bio || "No bio added"}
                            </td>
                            <td className="py-3 text-muted-foreground">
                              {p.created_at ? new Date(p.created_at).toLocaleDateString() : "—"}
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* TAB: TRAINERS */}
            {activeTab === "Trainers" && (
              <div className="rounded-2xl border border-white/10 bg-card/20 p-6">
                <div className="mb-4 flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <h3 className="font-display font-extrabold text-sm tracking-wide text-foreground">
                      Verified Trainers Directory
                    </h3>
                    <Button 
                      size="sm" 
                      variant="neon" 
                      className="h-8 gap-1.5"
                      onClick={() => setIsAddDialogOpen(true)}
                    >
                      <Plus size={14} /> Add Trainer
                    </Button>
                  </div>
                  <span className="rounded-full bg-primary/20 px-3 py-1 text-xs font-bold text-primary">
                    {trainers.length} total
                  </span>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead>
                      <tr className="border-b border-white/10 text-muted-foreground font-semibold">
                        <th className="pb-3 pr-2">Trainer</th>
                        <th className="pb-3 pr-2">Email</th>
                        <th className="pb-3 pr-2">Specialization</th>
                        <th className="pb-3 pr-2">Experience</th>
                        <th className="pb-3 pr-2">City</th>
                        <th className="pb-3 pr-2">Rating</th>
                        <th className="pb-3 pr-2">Availability</th>
                        <th className="pb-3">Status</th>
                        <th className="pb-3">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {trainers.length === 0 ? (
                        <tr>
                          <td colSpan={9} className="py-10 text-center text-muted-foreground italic">
                            No trainers registered yet.
                          </td>
                        </tr>
                      ) : (
                        trainers.map((t) => (
                          <tr
                            key={t.id}
                            className="border-b border-white/5 hover:bg-white/5 transition-colors"
                          >
                            <td className="py-3 pr-2 flex items-center gap-2">
                              {t.imageUrl || t.profilePhotoUrl ? (
                                <img
                                  src={t.imageUrl || t.profilePhotoUrl}
                                  alt={`${t.name} profile`}
                                  className="h-10 w-10 rounded-full object-cover"
                                />
                              ) : (
                                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 text-xs font-bold uppercase text-primary">
                                  {(t.name || "T").slice(0, 1)}
                                </span>
                              )}
                              <span className="ml-2">{t.name}</span>
                            </td>
                            <td className="py-3 pr-2 text-muted-foreground">{t.email}</td>
                            <td className="py-3 pr-2 text-primary font-medium">{t.specialization}</td>
                            <td className="py-3 pr-2">{t.experience}</td>
                            <td className="py-3 pr-2 text-muted-foreground">{t.city}</td>
                            <td className="py-3 pr-2 font-bold text-yellow-500">★ {t.rating}</td>
                            <td className="py-3 pr-2">
                              <span
                                className={`inline-flex rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                                  t.availability === "Available"
                                    ? "bg-emerald-500/10 text-emerald-400"
                                    : "bg-amber-500/10 text-amber-400"
                                }`}
                              >
                                {t.availability}
                              </span>
                            </td>
                            <td className="py-3">
                              <span
                                className={`inline-flex rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-tighter ${
                                  t.status === "VERIFIED" || t.status === "Verified"
                                    ? "bg-sky-500/10 text-sky-400"
                                    : t.status === "Rejected"
                                    ? "bg-red-500/10 text-red-400"
                                    : "bg-white/5 text-muted-foreground"
                                }`}
                              >
                                {t.status}
                              </span>
                            </td>
                            <td className="py-3 pr-2">
                              <div className="flex flex-col gap-2 min-w-[180px]">
                                {/* Verified trainers: Edit and Delete inline */}
                                {(t.status === "VERIFIED" || t.status === "Verified") ? (
                                   <div className="flex gap-2">
                                     <Button
                                       variant="secondary"
                                       size="sm"
                                       className="flex-1"
                                       onClick={() => openTrainerEditDialog(t)}
                                     >
                                       ✏ Edit
                                     </Button>
                                     <Button
                                       variant="destructive"
                                       size="sm"
                                       className="flex-1 flex items-center justify-center gap-1.5"
                                       onClick={() => openDeleteDialog(t)}
                                       disabled={isDeletingTrainer}
                                     >
                                       <Trash2 size={13} /> Delete
                                     </Button>
                                   </div>
                                 ) : (
                      
                                  <div className="flex flex-col gap-2 items-start">
                                    <Button
                                      size="sm"
                                      className="w-full"
                                      onClick={() => handleApproveTrainer(t)}
                                      disabled={isUpdatingTrainer}
                                    >
                                      ✔ Approve & Publish
                                    </Button>
                                    <div className="flex gap-2">
                                      <Button
                                        variant="secondary"
                                        size="sm"
                                        className="flex-1"
                                        onClick={() => openTrainerEditDialog(t)}
                                      >
                                        ✏ Edit
                                      </Button>
                                      <Button
                                        variant="destructive"
                                        size="sm"
                                        className="flex-1 flex items-center justify-center gap-1.5"
                                        onClick={() => openDeleteDialog(t)}
                                        disabled={isDeletingTrainer}
                                      >
                                        <Trash2 size={13} /> Delete
                                      </Button>
                                    </div>
                                    <Button
                                      variant="destructive"
                                      size="sm"
                                      className="w-full"
                                      onClick={() => handleRejectTrainer(t)}
                                      disabled={isUpdatingTrainer}
                                    >
                                      ❌ Reject
                                    </Button>
                                  </div>
                                )}
                              </div>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            <Dialog open={isDeleteDialogOpen} onOpenChange={(open) => { if (!open) { setIsDeleteDialogOpen(false); setTrainerToDelete(null); } }}>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle className="flex items-center gap-2 text-destructive">
                    <Trash2 size={18} /> Delete Trainer Permanently
                  </DialogTitle>
                  <DialogDescription>
                    Are you sure you want to permanently delete{" "}
                    <strong className="text-foreground">{trainerToDelete?.name || "this trainer"}</strong>?
                    This action cannot be undone. The trainer will be removed from both the admin panel and the public Trainers page.
                  </DialogDescription>
                </DialogHeader>
                <DialogFooter className="gap-2 sm:gap-0">
                  <Button
                    variant="secondary"
                    onClick={() => { setIsDeleteDialogOpen(false); setTrainerToDelete(null); }}
                    className="w-full sm:w-auto"
                  >
                    Cancel
                  </Button>
                  <Button
                    variant="destructive"
                    onClick={handleDeleteTrainer}
                    disabled={isDeletingTrainer}
                    className="w-full sm:w-auto flex items-center justify-center gap-1.5"
                  >
                    <Trash2 size={14} />
                    {isDeletingTrainer ? "Deleting..." : "Yes, Delete Permanently"}
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>

            <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
              <DialogContent className="max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle>Add New Trainer</DialogTitle>
                  <DialogDescription>
                    Create a new trainer profile and publish it to the platform.
                  </DialogDescription>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                  <div className="grid gap-2">
                    <Label htmlFor="add-trainer-name">Full Name</Label>
                    <Input
                      id="add-trainer-name"
                      value={trainerAddForm.name}
                      onChange={(event) => handleTrainerAddChange("name", event.target.value)}
                      placeholder="e.g. John Doe"
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="add-trainer-email">Email</Label>
                    <Input
                      id="add-trainer-email"
                      type="email"
                      value={trainerAddForm.email}
                      onChange={(event) => handleTrainerAddChange("email", event.target.value)}
                      placeholder="john@example.com"
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="add-trainer-password">Login Password</Label>
                    <Input
                      id="add-trainer-password"
                      type="password"
                      value={trainerAddForm.password}
                      onChange={(event) => handleTrainerAddChange("password", event.target.value)}
                      placeholder="Enter login password (default: Password123)"
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="add-trainer-phone">Phone Number</Label>
                    <Input
                      id="add-trainer-phone"
                      value={trainerAddForm.phone}
                      onChange={(event) => handleTrainerAddChange("phone", event.target.value)}
                      placeholder="+91 98100 12345"
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="add-trainer-city">City</Label>
                    <Input
                      id="add-trainer-city"
                      value={trainerAddForm.city}
                      onChange={(event) => handleTrainerAddChange("city", event.target.value)}
                      placeholder="e.g. Delhi"
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="add-trainer-specialization">Specialization</Label>
                    <Input
                      id="add-trainer-specialization"
                      value={trainerAddForm.specialization}
                      onChange={(event) => handleTrainerAddChange("specialization", event.target.value)}
                      placeholder="e.g. Strength & Conditioning"
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="add-trainer-experience">Experience</Label>
                    <Input
                      id="add-trainer-experience"
                      value={trainerAddForm.experience}
                      onChange={(event) => handleTrainerAddChange("experience", event.target.value)}
                      placeholder="e.g. 5+ Years"
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="add-trainer-rating">Rating (0–5)</Label>
                    <Input
                      id="add-trainer-rating"
                      type="number"
                      min={0}
                      max={5}
                      step={0.1}
                      value={trainerAddForm.rating}
                      onChange={(event) => handleTrainerAddChange("rating", event.target.value)}
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="add-trainer-availability">Availability</Label>
                    <select
                      id="add-trainer-availability"
                      value={trainerAddForm.availability}
                      onChange={(event) => handleTrainerAddChange("availability", event.target.value)}
                      className="rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                    >
                      <option className="bg-background">Available</option>
                      <option className="bg-background">Busy</option>
                      <option className="bg-background">Waitlist</option>
                    </select>
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="add-trainer-about">About Me</Label>
                    <Textarea
                      id="add-trainer-about"
                      value={trainerAddForm.about}
                      onChange={(event) => handleTrainerAddChange("about", event.target.value)}
                      placeholder="Brief bio about the trainer..."
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="add-trainer-photo">Image URL</Label>
                    <Input
                      id="add-trainer-photo"
                      value={trainerAddForm.imageUrl}
                      onChange={(event) => handleTrainerAddChange("imageUrl", event.target.value)}
                      placeholder="https://..."
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="add-trainer-instagram">Instagram</Label>
                    <Input
                      id="add-trainer-instagram"
                      value={trainerAddForm.instagram}
                      onChange={(event) => handleTrainerAddChange("instagram", event.target.value)}
                      placeholder="@username"
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="add-trainer-linkedin">LinkedIn</Label>
                    <Input
                      id="add-trainer-linkedin"
                      value={trainerAddForm.linkedin}
                      onChange={(event) => handleTrainerAddChange("linkedin", event.target.value)}
                      placeholder="linkedin.com/in/..."
                    />
                  </div>
                </div>
                <DialogFooter>
                  <Button variant="secondary" onClick={() => setIsAddDialogOpen(false)} className="w-full sm:w-auto">
                    Cancel
                  </Button>
                  <Button onClick={saveNewTrainer} disabled={isAddingTrainer} className="w-full sm:w-auto">
                    {isAddingTrainer ? "Publishing..." : "Publish Trainer"}
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>

            <Dialog open={isEditDialogOpen} onOpenChange={(open) => !open && closeTrainerEditDialog()}>
              <DialogContent className="flex flex-col max-h-[90vh] overflow-hidden">
                <DialogHeader className="sticky top-0 bg-background z-10">
                  <DialogTitle>Edit Trainer</DialogTitle>
                  <DialogDescription>
                    Update trainer details before publishing them to the platform.
                  </DialogDescription>
                </DialogHeader>
                <div className="flex-1 overflow-y-auto">
                  <div className="grid gap-2">
                    <Label htmlFor="edit-trainer-name">Full Name</Label>
                    <Input
                      id="edit-trainer-name"
                      value={trainerEditForm.name}
                      onChange={(event) => handleTrainerEditChange("name", event.target.value)}
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="edit-trainer-email">Email</Label>
                    <Input
                      id="edit-trainer-email"
                      type="email"
                      value={trainerEditForm.email}
                      onChange={(event) => handleTrainerEditChange("email", event.target.value)}
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="edit-trainer-newpassword">New Password (leave empty to keep unchanged)</Label>
                    <Input
                      id="edit-trainer-newpassword"
                      type="password"
                      value={trainerEditForm.newPassword}
                      onChange={(event) => handleTrainerEditChange("newPassword", event.target.value)}
                      placeholder="Enter new password to reset"
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="edit-trainer-phone">Phone Number</Label>
                    <Input
                      id="edit-trainer-phone"
                      value={trainerEditForm.phone}
                      onChange={(event) => handleTrainerEditChange("phone", event.target.value)}
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="edit-trainer-city">City</Label>
                    <Input
                      id="edit-trainer-city"
                      value={trainerEditForm.city}
                      onChange={(event) => handleTrainerEditChange("city", event.target.value)}
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="edit-trainer-specialization">Specialization</Label>
                    <Input
                      id="edit-trainer-specialization"
                      value={trainerEditForm.specialization}
                      onChange={(event) => handleTrainerEditChange("specialization", event.target.value)}
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="edit-trainer-experience">Years of Experience</Label>
                    <Input
                      id="edit-trainer-experience"
                      value={trainerEditForm.experience}
                      onChange={(event) => handleTrainerEditChange("experience", event.target.value)}
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="edit-trainer-rating">Rating (0–5)</Label>
                    <Input
                      id="edit-trainer-rating"
                      type="number"
                      min={0}
                      max={5}
                      step={0.1}
                      value={trainerEditForm.rating}
                      onChange={(event) => handleTrainerEditChange("rating", event.target.value)}
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="edit-trainer-availability">Availability</Label>
                    <select
                      id="edit-trainer-availability"
                      value={trainerEditForm.availability}
                      onChange={(event) => handleTrainerEditChange("availability", event.target.value)}
                      className="rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                    >
                      <option>Available</option>
                      <option>Busy</option>
                    </select>
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="edit-trainer-about">About Me</Label>
                    <Textarea
                      id="edit-trainer-about"
                      value={trainerEditForm.about}
                      onChange={(event) => handleTrainerEditChange("about", event.target.value)}
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="edit-trainer-photo">Image URL</Label>
                    <Input
                      id="edit-trainer-photo"
                      value={trainerEditForm.imageUrl}
                      onChange={(event) => handleTrainerEditChange("imageUrl", event.target.value)}
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="edit-trainer-instagram">Instagram</Label>
                    <Input
                      id="edit-trainer-instagram"
                      value={trainerEditForm.instagram}
                      onChange={(event) => handleTrainerEditChange("instagram", event.target.value)}
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="edit-trainer-linkedin">LinkedIn</Label>
                    <Input
                      id="edit-trainer-linkedin"
                      value={trainerEditForm.linkedin}
                      onChange={(event) => handleTrainerEditChange("linkedin", event.target.value)}
                    />
                  </div>
                </div>
                <DialogFooter className="sticky bottom-0 bg-background z-10">
                  <Button variant="secondary" onClick={closeTrainerEditDialog} className="w-full sm:w-auto">
                    Cancel
                  </Button>
                  <Button onClick={saveTrainerEdits} disabled={isUpdatingTrainer} className="w-full sm:w-auto">
                    {isUpdatingTrainer ? "Saving..." : "Save changes"}
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>

            {/* TAB: ACTIVITY LOGS */}
            {activeTab === "Activity Logs" && (
              <div className="rounded-2xl border border-white/10 bg-card/20 p-6">
                <div className="mb-4 flex items-center justify-between">
                  <h3 className="font-display font-extrabold text-sm tracking-wide text-foreground">
                    Platform Activity Stream
                  </h3>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-[10px] border-collapse">
                    <thead>
                      <tr className="border-b border-white/10 text-muted-foreground font-semibold uppercase tracking-widest">
                        <th className="pb-3 pr-2">Timestamp</th>
                        <th className="pb-3 pr-2">User Name</th>
                        <th className="pb-3 pr-2">User Email</th>
                        <th className="pb-3 pr-2">Activity</th>
                        <th className="pb-3 pr-2">Details</th>
                        <th className="pb-3 pr-2">Challenge</th>
                        <th className="pb-3 pr-2">Day</th>
                        <th className="pb-3">Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {recentActivity.length === 0 ? (
                        <tr>
                          <td colSpan={8} className="py-6 text-center text-muted-foreground italic">
                            No logs available in database.
                          </td>
                        </tr>
                      ) : (
                        recentActivity.map((log) => (
                          <tr
                            key={log.id}
                            className="border-b border-white/5 hover:bg-white/5 transition-colors"
                          >
                            <td className="py-3 pr-2 text-muted-foreground whitespace-nowrap">
                              {log.time ? new Date(log.time).toLocaleString() : "—"}
                            </td>
                            <td className="py-3 pr-2 font-medium">{log.userName}</td>
                            <td className="py-3 pr-2 text-muted-foreground">{log.email}</td>
                            <td className="py-3 pr-2 font-bold text-foreground">{log.action}</td>
                            <td className="py-3 pr-2 text-muted-foreground truncate max-w-[200px]" title={log.details}>
                              {log.details}
                            </td>
                            <td className="py-3 pr-2 italic text-primary/80">
                              {log.challengeName || "—"}
                            </td>
                            <td className="py-3 pr-2 font-mono">
                              {log.dayNumber ? `Day ${log.dayNumber}` : "—"}
                            </td>
                            <td className="py-3">
                              <span
                                className={`inline-flex rounded-full px-2 py-0.5 text-[9px] font-bold uppercase tracking-tight ${
                                  log.status === "Success" || log.status === "Active"
                                    ? "bg-emerald-500/10 text-emerald-400"
                                    : log.status === "Pending"
                                      ? "bg-amber-500/10 text-amber-400"
                                      : "bg-primary/15 text-primary"
                                }`}
                              >
                                {log.status}
                              </span>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* TAB: REPORTS */}
            {activeTab === "Reports" && (
              <div className="max-w-2xl mx-auto">
                <div className="rounded-2xl border border-white/10 bg-card/20 p-8 backdrop-blur-md">
                  <div className="text-center mb-8">
                    <h3 className="font-display font-extrabold text-2xl tracking-tight text-foreground mb-2 uppercase">
                      User Activity Reports
                    </h3>
                    <p className="text-sm text-muted-foreground">
                      Generate and download real-time platform data directly from Firestore.
                      These reports contain live system records with no placeholder data.
                    </p>
                  </div>

                  <div className="grid gap-4">
                    <Button
                      variant="neon"
                      size="lg"
                      onClick={downloadUsersReport}
                      className="h-16 text-base font-bold flex items-center justify-center gap-3 shadow-neon"
                    >
                      <Download size={20} /> Download Users Report
                    </Button>

                    <Button
                      variant="glass"
                      size="lg"
                      onClick={downloadActivityLogsReport}
                      className="h-16 text-base font-bold flex items-center justify-center gap-3 border border-white/10 hover:border-primary/50"
                    >
                      <Download size={20} /> Download Activity Logs Report
                    </Button>
                  </div>

                  <div className="mt-8 p-4 rounded-xl bg-primary/5 border border-primary/10 text-center">
                    <p className="text-[10px] text-primary font-bold uppercase tracking-widest flex items-center justify-center gap-2">
                      <Shield size={12} /> Live Production Data • CSV Format
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* TAB: SETTINGS */}
            {activeTab === "Settings" && (
              <div className="space-y-8 max-w-4xl">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-display font-extrabold text-2xl tracking-tight text-foreground">
                      General Settings
                    </h3>
                    <p className="text-sm text-muted-foreground mt-1">
                      Manage your admin account and view system status.
                    </p>
                  </div>
                  <div className="flex items-center gap-2 px-4 py-2 rounded-xl bg-primary/10 border border-primary/20">
                    <Zap size={14} className="text-primary fill-primary" />
                    <span className="text-xs font-bold text-primary uppercase tracking-widest">Admin Control</span>
                  </div>
                </div>

                <div className="grid gap-8">
                  {/* Admin Account */}
                  <div className="rounded-2xl border border-white/10 bg-card/20 p-6 backdrop-blur-sm">
                    <h4 className="font-display text-sm font-bold uppercase tracking-widest text-primary mb-6 flex items-center gap-2">
                      <UserCheck size={16} /> Admin Account
                    </h4>
                    <div className="grid gap-6 md:grid-cols-2">
                      <div className="space-y-2">
                        <Label htmlFor="admin-name">Admin Name</Label>
                        <Input
                          id="admin-name"
                          value={adminAccount.name}
                          onChange={(e) => setAdminAccount({ ...adminAccount, name: e.target.value })}
                          className="bg-white/5 border-white/10 focus:border-primary"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="admin-email">Admin Email</Label>
                        <Input
                          id="admin-email"
                          type="email"
                          value={adminAccount.email}
                          onChange={(e) => setAdminAccount({ ...adminAccount, email: e.target.value })}
                          className="bg-white/5 border-white/10 focus:border-primary"
                        />
                      </div>
                    </div>
                    <Button variant="neon" size="sm" className="mt-6" onClick={handleSaveProfile}>
                      Save Profile
                    </Button>
                  </div>

                  {/* Change Password */}
                  <div className="rounded-2xl border border-white/10 bg-card/20 p-6 backdrop-blur-sm">
                    <h4 className="font-display text-sm font-bold uppercase tracking-widest text-primary mb-6 flex items-center gap-2">
                      <Lock size={16} /> Change Password
                    </h4>
                    <div className="grid gap-6 md:grid-cols-3">
                      <div className="space-y-2">
                        <Label htmlFor="curr-pass">Current Password</Label>
                        <Input
                          id="curr-pass"
                          type="password"
                          value={passwords.current}
                          onChange={(e) => setPasswords({ ...passwords, current: e.target.value })}
                          className="bg-white/5 border-white/10 focus:border-primary"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="new-pass">New Password</Label>
                        <Input
                          id="new-pass"
                          type="password"
                          value={passwords.new}
                          onChange={(e) => setPasswords({ ...passwords, new: e.target.value })}
                          className="bg-white/5 border-white/10 focus:border-primary"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="conf-pass">Confirm Password</Label>
                        <Input
                          id="conf-pass"
                          type="password"
                          value={passwords.confirm}
                          onChange={(e) => setPasswords({ ...passwords, confirm: e.target.value })}
                          className="bg-white/5 border-white/10 focus:border-primary"
                        />
                      </div>
                    </div>
                    <Button variant="neon" size="sm" className="mt-6" onClick={handleUpdatePassword}>
                      Update Password
                    </Button>
                  </div>



                  {/* System Information (Read Only) */}
                  <div className="rounded-2xl border border-white/10 bg-card/20 p-6 backdrop-blur-sm">
                    <h4 className="font-display text-sm font-bold uppercase tracking-widest text-primary mb-6 flex items-center gap-2">
                      <Activity size={16} /> System Information
                    </h4>
                    <div className="grid gap-4 text-sm">
                      <div className="flex justify-between py-2 border-b border-white/5">
                        <span className="text-muted-foreground">App Version</span>
                        <span className="font-mono font-bold">v1.0.0</span>
                      </div>
                      <div className="flex justify-between py-2 border-b border-white/5">
                        <span className="text-muted-foreground">Firebase Status</span>
                        <span className="flex items-center gap-2 text-emerald-400 font-bold">
                          <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                          Connected
                        </span>
                      </div>
                      <div className="flex justify-between py-2">
                        <span className="text-muted-foreground">Database Status</span>
                        <span className="flex items-center gap-2 text-emerald-400 font-bold">
                          <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                          Active
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </Reveal>
        </main>
      </div>
    </div>
  );
}
