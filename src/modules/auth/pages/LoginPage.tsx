import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ShieldCheck } from "lucide-react";
import {
  loginSchema,
  otpPhoneSchema,
  type LoginFormValues,
  type OtpPhoneFormValues,
} from "@/modules/auth/loginSchema";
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

  const requireOtp = useSessionStore((s) => s.requireOtp);
  const otpForm = useForm<OtpPhoneFormValues>({
    resolver: zodResolver(otpPhoneSchema),
    defaultValues: { phone: "" },
  });

  const [otpError, setOtpError] = useState<string | null>(null);

  async function onSendOtp(values: OtpPhoneFormValues) {
    setOtpError(null);
    try {
      const challenge = await authService.sendOtp(values.phone);
      requireOtp(challenge);
      navigate("/otp");
    } catch (err) {
      setOtpError(err instanceof Error ? err.message : "Unable to send the code.");
    }
  }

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
        <div className={styles.formStack}>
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
        </form>

        <form className={`${styles.form} ${styles.otpForm}`} onSubmit={otpForm.handleSubmit(onSendOtp)} noValidate>
          <div className={styles.divider}>
            <span>or sign in with a one-time code</span>
          </div>
          <FieldLabel>Mobile number</FieldLabel>
          <Input
            type="tel"
            inputMode="numeric"
            placeholder="98765 43210"
            autoComplete="tel-national"
            error={otpForm.formState.errors.phone?.message}
            {...otpForm.register("phone")}
          />
          {otpError ? <div className={styles.errorBanner}>{otpError}</div> : null}
          <Button
            type="submit"
            variant="secondary"
            isLoading={otpForm.formState.isSubmitting}
            className={styles.submit}
          >
            Send OTP
          </Button>

          <div className={styles.securityNote}>
            <ShieldCheck size={13} />
            Protected by two-factor authentication. Every sign-in and admin action is written to
            the audit log.
          </div>
        </form>
        </div>
      </div>
    </div>
  );
}
