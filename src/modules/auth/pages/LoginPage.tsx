import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ShieldCheck } from "lucide-react";
import { loginSchema, type LoginFormValues } from "@/modules/auth/loginSchema";
import { authService } from "@/services/auth";
import { useSessionStore } from "@/store/sessionStore";
import { homePath } from "@/constants/permissions";
import { AUTH_NOTICE_KEY } from "@/lib/apiClient";
import type { AdminUser } from "@/types/auth";
import { Input, FieldLabel } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import styles from "./LoginPage.module.css";

export function LoginPage() {
  const navigate = useNavigate();
  const completeOtp = useSessionStore((s) => s.completeOtp);
  const [authError, setAuthError] = useState<string | null>(() => {
    const notice = sessionStorage.getItem(AUTH_NOTICE_KEY);
    sessionStorage.removeItem(AUTH_NOTICE_KEY);
    return notice;
  });

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  async function onSubmit(values: LoginFormValues) {
    setAuthError(null);
    try {
      const result = await authService.login(values);
      const user = result.user as AdminUser;
      completeOtp(user);
      navigate(homePath(user.permissions, user.locationScope), { replace: true });
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : "Unable to sign in.");
    }
  }

  return (
    <div className={styles.wrap}>
      <div className={styles.brand}>
        <div className={styles.brandTop}>
          <img src="/selorg-admin-logo.png" alt="Selorg Admin" className={styles.mark} />
          <div>
            <div className={styles.brandName}>Selorg</div>
            <div className={styles.brandSub}>Dark store operations</div>
          </div>
        </div>
        <div className={styles.pitch}>
          <div className={styles.headline}>
            One console for warehouse, dark stores, pickers and riders.
          </div>
          <div className={styles.subline}>
            Central warehouse receiving through to the customer&rsquo;s doorstep — every order,
            transfer, scan and settlement in one place.
          </div>
        </div>
      </div>

      <div className={styles.formSide}>
        <form className={styles.form} onSubmit={handleSubmit(onSubmit)} noValidate>
          <div className={styles.formTitle}>Sign in</div>
          <div className={styles.formSub}>
            Use your Selorg work account. Access is scoped to your role.
          </div>

          <FieldLabel>Work email</FieldLabel>
          <Input
            type="email"
            placeholder="arun@selorg.in"
            autoComplete="username"
            error={errors.email?.message}
            {...register("email")}
          />

          <div className={styles.spacer} />
          <FieldLabel>Password</FieldLabel>
          <Input
            type="password"
            placeholder="••••••••"
            autoComplete="current-password"
            error={errors.password?.message}
            {...register("password")}
          />

          {authError ? <div className={styles.errorBanner}>{authError}</div> : null}

          <Button
            type="submit"
            variant="primary"
            isLoading={isSubmitting}
            className={styles.submit}
          >
            Continue
          </Button>

          <div className={styles.footerRow}>
            <a href="#forgot">Forgot password?</a>
            <span className={styles.sso}>SSO available for admins</span>
          </div>

          <div className={styles.securityNote}>
            <ShieldCheck size={13} />
            Protected by two-factor authentication. Every sign-in and admin action is written to
            the audit log.
          </div>
        </form>
      </div>
    </div>
  );
}
