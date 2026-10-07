import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { passwordSchema, profileSchema, type PasswordFormValues, type ProfileFormValues } from "@/modules/account/passwordSchema";
import { useChangePassword, useUpdateProfile } from "@/modules/account/hooks/useAccount";
import { useNotificationPrefs, useUpdateNotificationPrefs } from "@/modules/account/hooks/useNotificationPrefs";
import { useSessionStore } from "@/store/sessionStore";
import { useUiStore } from "@/store/uiStore";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Dialog } from "@/components/ui/Dialog";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { Input, FieldLabel } from "@/components/ui/Input";
import { CardSkeleton } from "@/components/ui/Skeleton";
import { EmptyState, ErrorState } from "@/components/ui/EmptyState";
import { NOTIFICATION_PREF_ITEMS } from "@/types/account";
import type { NotificationPrefKey } from "@/types/account";
import styles from "./AccountPage.module.css";

const TABS = ["Profile", "Security", "Notifications", "Sessions", "Appearance"];

function initials(name: string): string {
  return name
    .split(" ")
    .map((p) => p[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

export function AccountPage() {
  const user = useSessionStore((s) => s.user);
  const logout = useSessionStore((s) => s.logout);
  const pushToast = useUiStore((s) => s.pushToast);
  const theme = useUiStore((s) => s.theme);
  const setTheme = useUiStore((s) => s.setTheme);
  const sidebarExpanded = useUiStore((s) => s.sidebarExpanded);
  const toggleSidebar = useUiStore((s) => s.toggleSidebar);
  const { data: prefs, isLoading, isError, refetch } = useNotificationPrefs();
  const updatePrefs = useUpdateNotificationPrefs();
  const [tab, setTab] = useState(TABS[0] as string);
  const [passwordDialogOpen, setPasswordDialogOpen] = useState(false);
  const [signOutOpen, setSignOutOpen] = useState(false);

  const [profileDialogOpen, setProfileDialogOpen] = useState(false);
  const updateProfile = useUpdateProfile();
  const changePassword = useChangePassword();

  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors },
  } = useForm<PasswordFormValues>({
    resolver: zodResolver(passwordSchema),
    defaultValues: { currentPassword: "", newPassword: "", confirmPassword: "" },
  });

  const profileForm = useForm<ProfileFormValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: { name: "", phone: "" },
  });

  function openProfileDialog() {
    profileForm.reset({ name: user?.name ?? "", phone: user?.phone ?? "" });
    setProfileDialogOpen(true);
  }

  function onSubmitProfile(values: ProfileFormValues) {
    if (updateProfile.isPending) return;
    if (values.name === (user?.name ?? "") && values.phone === (user?.phone ?? "")) {
      pushToast("No changes to save", "info");
      return;
    }
    updateProfile.mutate(values, {
      onSuccess: () => {
        setProfileDialogOpen(false);
        pushToast("Profile updated", "success");
      },
      onError: (err) => pushToast(err instanceof Error ? err.message : "Could not update the profile", "error"),
    });
  }

  function onSubmitPassword(values: PasswordFormValues) {
    if (changePassword.isPending) return;
    changePassword.mutate(
      { currentPassword: values.currentPassword, newPassword: values.newPassword },
      {
        onSuccess: () => {
          reset();
          setPasswordDialogOpen(false);
          pushToast("Password changed", "success");
        },
        onError: (err) => {
          const message = err instanceof Error ? err.message : "Could not change the password";
          if (/current password/i.test(message)) setError("currentPassword", { message });
          else pushToast(message, "error");
        },
      }
    );
  }

  function toggleChannel(key: NotificationPrefKey) {
    if (!prefs) return;
    updatePrefs.mutate(
      { ...prefs, [key]: !prefs[key] },
      { onSuccess: () => pushToast("Preference saved", "success") }
    );
  }

  function securityAction(action: string) {
    if (action === "Change password") {
      setPasswordDialogOpen(true);
    }
  }

  function appearanceAction(label: string) {
    if (label === "Theme") {
      setTheme(theme === "light" ? "dark" : "light");
      return;
    }
    if (label === "Sidebar") toggleSidebar();
  }

  const displayName = user?.fullName ?? user?.name ?? "—";

  return (
    <div className={styles.wrap}>
      <Card className={styles.heroCard}>
        <span className={styles.avatar}>{user ? initials(displayName) : "—"}</span>
        <div className={styles.heroBody}>
          <div className={styles.heroName}>{displayName}</div>
          <div className={styles.heroContact}>
            {user?.email ?? "—"}
            {user?.phone ? ` · ${user.phone}` : ""}
          </div>
          <div className={styles.heroBadges}>
            {user ? <span className={styles.badgePill} data-tone="brand">{user.role}</span> : null}
            <span className={styles.badgePill}>{user?.scopeLabel ?? user?.scope ?? "—"}</span>
            <span className={styles.badgePill}>{user?.twoFactorEnabled ? "2FA enabled" : "2FA disabled"}</span>
          </div>
        </div>
        <Button variant="danger" onClick={() => setSignOutOpen(true)}>
          Sign out
        </Button>
      </Card>

      <div className={styles.tabs}>
        {TABS.map((t) => (
          <button key={t} type="button" className={styles.tabChip} data-active={t === tab} onClick={() => setTab(t)}>
            {t}
          </button>
        ))}
      </div>

      {tab === "Profile" ? (
        <Card className={styles.card}>
          <div className={styles.sectionTitle}>
            Profile
            <Button variant="secondary" onClick={openProfileDialog} disabled={!user}>
              Edit profile
            </Button>
          </div>
          <div className={styles.profileGrid}>
            <div className={styles.field}>
              <span className={styles.fieldLabel}>Full name</span>
              <span className={styles.fieldValue}>{displayName}</span>
            </div>
            <div className={styles.field}>
              <span className={styles.fieldLabel}>Work email</span>
              <span className={styles.fieldValue}>{user?.email ?? "—"}</span>
            </div>
            <div className={styles.field}>
              <span className={styles.fieldLabel}>Phone</span>
              <span className={styles.fieldValue}>{user?.phone ?? "—"}</span>
            </div>
            <div className={styles.field}>
              <span className={styles.fieldLabel}>Role</span>
              <span className={styles.fieldValue}>{user?.role ?? "—"}</span>
            </div>
            <div className={styles.field}>
              <span className={styles.fieldLabel}>Scope</span>
              <span className={styles.fieldValue}>{user?.scopeLabel ?? user?.scope ?? "—"}</span>
            </div>
            <div className={styles.field}>
              <span className={styles.fieldLabel}>User ID</span>
              <span className={styles.fieldValue}>{user?.uniqueId || user?.employeeId || "—"}</span>
            </div>
            <div className={styles.field}>
              <span className={styles.fieldLabel}>Reporting to</span>
              <span className={styles.fieldValue}>{user?.reportingTo ?? "—"}</span>
            </div>
            <div className={styles.field}>
              <span className={styles.fieldLabel}>Joined</span>
              <span className={styles.fieldValue}>{user?.joined ?? "—"}</span>
            </div>
          </div>
        </Card>
      ) : null}

      {tab === "Security" ? (
        <Card className={styles.card}>
          <div className={styles.sectionTitle}>Security</div>
          <div className={styles.rowList}>
            <div className={styles.settingRow}>
              <div className={styles.settingIdentity}>
                <div className={styles.settingLabel}>Password</div>
                <div className={styles.settingValue}>Used to sign in to the admin dashboard</div>
              </div>
              <button type="button" className={styles.rowActionBtn} onClick={() => securityAction("Change password")}>
                Change password
              </button>
            </div>
            <div className={styles.settingRow}>
              <div className={styles.settingIdentity}>
                <div className={styles.settingLabel}>Two-factor authentication</div>
                <div className={styles.settingValue}>{user?.twoFactorEnabled ? "Enabled" : "Disabled"}</div>
              </div>
              <Badge label={user?.twoFactorEnabled ? "Enabled" : "Disabled"} tone={user?.twoFactorEnabled ? "green" : "grey"} />
            </div>
          </div>
        </Card>
      ) : null}

      {tab === "Notifications" ? (
        <Card className={styles.card}>
          <div className={styles.sectionTitle}>Notification preferences</div>
          {isLoading ? (
            <CardSkeleton />
          ) : isError || !prefs ? (
            <ErrorState message="Couldn't load notification preferences." onRetry={() => refetch()} />
          ) : (
            <div className={styles.rowList}>
              {NOTIFICATION_PREF_ITEMS.map((item) => (
                <div key={item.key} className={styles.settingRow}>
                  <div className={styles.settingIdentity}>
                    <div className={styles.settingLabel}>{item.label}</div>
                    <div className={styles.settingValue}>{item.sub}</div>
                  </div>
                  <span className={styles.toggleState}>{prefs[item.key] ? "On" : "Off"}</span>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={prefs[item.key]}
                    aria-label={item.label}
                    disabled={updatePrefs.isPending}
                    className={styles.toggle}
                    data-on={prefs[item.key]}
                    onClick={() => toggleChannel(item.key)}
                  >
                    <span className={styles.toggleThumb} />
                  </button>
                </div>
              ))}
            </div>
          )}
        </Card>
      ) : null}

      {tab === "Sessions" ? (
        <Card className={styles.card}>
          <div className={styles.sectionTitle}>Active sessions</div>
          <EmptyState title="No session list" description="This account does not return other signed-in devices." />
        </Card>
      ) : null}

      {tab === "Appearance" ? (
        <Card className={styles.card}>
          <div className={styles.sectionTitle}>Appearance & defaults</div>
          <div className={styles.rowList}>
            <div className={styles.settingRow}>
              <div className={styles.settingIdentity}>
                <div className={styles.settingLabel}>Theme</div>
                <div className={styles.settingValue}>{theme === "light" ? "Light" : "Dark"}</div>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={theme === "dark"}
                aria-label="Dark theme"
                className={styles.toggle}
                data-on={theme === "dark"}
                onClick={() => appearanceAction("Theme")}
              >
                <span className={styles.toggleThumb} />
              </button>
            </div>
            <div className={styles.settingRow}>
              <div className={styles.settingIdentity}>
                <div className={styles.settingLabel}>Sidebar</div>
                <div className={styles.settingValue}>{sidebarExpanded ? "Expanded" : "Collapsed"}</div>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={sidebarExpanded}
                aria-label="Expand sidebar"
                className={styles.toggle}
                data-on={sidebarExpanded}
                onClick={() => appearanceAction("Sidebar")}
              >
                <span className={styles.toggleThumb} />
              </button>
            </div>
          </div>
        </Card>
      ) : null}

      <ConfirmDialog
        open={signOutOpen}
        onOpenChange={setSignOutOpen}
        title="Sign out?"
        description="You will need to sign in again to use the admin dashboard."
        confirmLabel="Sign out"
        tone="danger"
        onConfirm={() => {
          setSignOutOpen(false);
          logout();
        }}
      />

      <Dialog
        open={passwordDialogOpen}
        onOpenChange={setPasswordDialogOpen}
        title="Change password"
        footer={
          <>
            <Button variant="secondary" onClick={() => setPasswordDialogOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" isLoading={changePassword.isPending} onClick={handleSubmit(onSubmitPassword)}>
              Update password
            </Button>
          </>
        }
      >
        <form className={styles.form} onSubmit={handleSubmit(onSubmitPassword)} noValidate>
          <FieldLabel>Current password</FieldLabel>
          <Input
            type="password"
            autoComplete="current-password"
            error={errors.currentPassword?.message}
            {...register("currentPassword")}
          />

          <div className={styles.spacer} />
          <FieldLabel>New password</FieldLabel>
          <Input
            type="password"
            autoComplete="new-password"
            error={errors.newPassword?.message}
            {...register("newPassword")}
          />

          <div className={styles.spacer} />
          <FieldLabel>Confirm new password</FieldLabel>
          <Input
            type="password"
            autoComplete="new-password"
            error={errors.confirmPassword?.message}
            {...register("confirmPassword")}
          />
        </form>
      </Dialog>

      <Dialog
        open={profileDialogOpen}
        onOpenChange={setProfileDialogOpen}
        title="Edit profile"
        footer={
          <>
            <Button variant="secondary" onClick={() => setProfileDialogOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" isLoading={updateProfile.isPending} onClick={profileForm.handleSubmit(onSubmitProfile)}>
              Save changes
            </Button>
          </>
        }
      >
        <form className={styles.form} onSubmit={profileForm.handleSubmit(onSubmitProfile)} noValidate>
          <FieldLabel>Full name</FieldLabel>
          <Input autoComplete="name" maxLength={80} error={profileForm.formState.errors.name?.message} {...profileForm.register("name")} />

          <div className={styles.spacer} />
          <FieldLabel>Phone</FieldLabel>
          <Input
            type="tel"
            inputMode="numeric"
            autoComplete="tel-national"
            maxLength={10}
            placeholder="10-digit mobile number"
            error={profileForm.formState.errors.phone?.message}
            {...profileForm.register("phone")}
          />

          <div className={styles.spacer} />
          <FieldLabel>Work email</FieldLabel>
          <Input value={user?.email ?? ""} disabled readOnly />
        </form>
      </Dialog>
    </div>
  );
}
