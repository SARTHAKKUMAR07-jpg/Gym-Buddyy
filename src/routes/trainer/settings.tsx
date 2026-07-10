import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { auth } from "@/lib/firebase";
import {
  updatePassword,
  reauthenticateWithCredential,
  EmailAuthProvider,
} from "firebase/auth";
import { Link } from "@tanstack/react-router";
import { PageShell } from "@/components/gymbuddy-shell";
import { Reveal } from "@/components/reveal";
import { Settings, ArrowLeft, Lock, Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";

export const Route = createFileRoute("/trainer/settings")({
  component: TrainerSettings,
});

function TrainerSettings() {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [saving, setSaving] = useState(false);

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!currentPassword || !newPassword || !confirmPassword) {
      toast.error("Please fill in all password fields.");
      return;
    }
    if (newPassword.length < 6) {
      toast.error("New password must be at least 6 characters.");
      return;
    }
    if (newPassword !== confirmPassword) {
      toast.error("New passwords do not match.");
      return;
    }

    const user = auth.currentUser;
    if (!user || !user.email) {
      toast.error("You must be signed in to change your password.");
      return;
    }

    setSaving(true);
    try {
      // Re-authenticate
      const credential = EmailAuthProvider.credential(user.email, currentPassword);
      await reauthenticateWithCredential(user, credential);

      // Update password
      await updatePassword(user, newPassword);

      toast.success("Password updated successfully.");
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (err: any) {
      console.error("Password change failed:", err);
      if (err.code === "auth/wrong-password" || err.code === "auth/invalid-credential") {
        toast.error("Current password is incorrect.");
      } else {
        toast.error(err.message || "Failed to update password.");
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <PageShell>
      <section className="section-shell" style={{ paddingTop: "6rem", paddingBottom: "4rem" }}>
        <Reveal>
          <div className="flex items-center gap-3 mb-6">
            <Link to="/trainer/dashboard">
              <Button variant="ghost" size="sm" className="gap-1.5 text-muted-foreground hover:text-foreground">
                <ArrowLeft size={14} /> Dashboard
              </Button>
            </Link>
          </div>

          <div className="flex items-center gap-3 mb-8">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10 border border-primary/20 shadow-neon">
              <Settings size={22} className="text-primary" />
            </div>
            <div>
              <h1 className="font-display text-2xl font-extrabold tracking-tight text-foreground uppercase">
                Settings
              </h1>
              <p className="text-sm text-muted-foreground">Manage your account security.</p>
            </div>
          </div>
        </Reveal>

        <Reveal>
          <div className="rounded-3xl border border-white/10 bg-card/40 backdrop-blur-md p-6 md:p-8 shadow-xl max-w-lg">
            <div className="flex items-center gap-2 mb-6">
              <Lock size={18} className="text-primary" />
              <h2 className="font-display text-lg font-extrabold uppercase tracking-tight">Change Password</h2>
            </div>

            <form onSubmit={handleChangePassword} className="space-y-4">
              <div className="space-y-1.5">
                <Label className="text-xs uppercase tracking-wider text-muted-foreground font-semibold">Current Password</Label>
                <Input
                  type="password"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  placeholder="Enter current password"
                  required
                />
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs uppercase tracking-wider text-muted-foreground font-semibold">New Password</Label>
                <Input
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Enter new password (min 6 chars)"
                  required
                />
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs uppercase tracking-wider text-muted-foreground font-semibold">Confirm New Password</Label>
                <Input
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter new password"
                  required
                />
              </div>

              <Button
                type="submit"
                variant="neon"
                className="w-full h-11 text-sm font-bold uppercase tracking-wider shadow-neon gap-2 mt-4"
                disabled={saving}
              >
                <Save size={16} /> {saving ? "Updating…" : "Update Password"}
              </Button>
            </form>
          </div>
        </Reveal>
      </section>
    </PageShell>
  );
}
