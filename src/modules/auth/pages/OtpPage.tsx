import { useEffect, useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ShieldCheck } from "lucide-react";
import { otpSchema, type OtpFormValues } from "@/modules/auth/loginSchema";
import { authService } from "@/services/auth";
import { useSessionStore } from "@/store/sessionStore";
import { homePath } from "@/constants/permissions";
import type { OtpChallenge } from "@/types/auth";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import styles from "./OtpPage.module.css";

function secondsLeft(challenge: OtpChallenge, field: "expiresInSeconds" | "resendInSeconds", now: number): number {
  return Math.max(0, Math.ceil(challenge[field] - (now - challenge.receivedAt) / 1000));
}

function clock(total: number): string {
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, "0")}`;
}

export function OtpPage() {
  const navigate = useNavigate();
  const pendingOtp = useSessionStore((s) => s.pendingOtp);
  const requireOtp = useSessionStore((s) => s.requireOtp);
  const completeOtp = useSessionStore((s) => s.completeOtp);
  const [authError, setAuthError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [resending, setResending] = useState(false);
  const [now, setNow] = useState(() => Date.now());
  // completeOtp() clears pendingOtp on success, which would otherwise make the guard below
  // bounce back to /login in the same tick as the intended navigation.
  const [verified, setVerified] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<OtpFormValues>({ resolver: zodResolver(otpSchema), defaultValues: { code: "" } });

  useEffect(() => {
    document.title = "OTP · Selorg Admin";
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  if (!pendingOtp && !verified) {
    return <Navigate to="/login" replace />;
  }

  const expiresIn = pendingOtp ? secondsLeft(pendingOtp, "expiresInSeconds", now) : 0;
  const resendIn = pendingOtp ? secondsLeft(pendingOtp, "resendInSeconds", now) : 0;

  async function onSubmit(values: OtpFormValues) {
    if (!pendingOtp) return;
    setAuthError(null);
    setNotice(null);
    try {
      const user = await authService.verifyOtp(pendingOtp.challengeId, values.code);
      setVerified(true);
      completeOtp(user);
      navigate(homePath(user.permissions, user.locationScope), { replace: true });
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : "Unable to verify the code.");
    }
  }

  async function onResend() {
    if (!pendingOtp) return;
    setAuthError(null);
    setResending(true);
    try {
      const next = await authService.resendOtp(pendingOtp.challengeId);
      requireOtp(next);
      reset({ code: "" });
      setNotice(`A new code was sent to ${next.maskedPhone}.`);
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : "Unable to resend the code.");
    } finally {
      setResending(false);
    }
  }

  function onChangeNumber() {
    useSessionStore.setState({ pendingOtp: null });
    navigate("/login", { replace: true });
  }

  return (
    <div className={styles.wrap}>
      <Card className={styles.card}>
        <div className={styles.icon}>
          <ShieldCheck size={20} />
        </div>
        <h1 className={styles.title}>OTP</h1>
        <div className={styles.desc}>
          Enter the 6-digit code sent to <strong>{pendingOtp?.maskedPhone}</strong>.{" "}
          {expiresIn > 0 ? `It expires in ${clock(expiresIn)}.` : "This code has expired; resend a new one."}
        </div>

        <form onSubmit={handleSubmit(onSubmit)} noValidate>
          <input
            className={styles.codeInput}
            placeholder="000000"
            inputMode="numeric"
            autoComplete="one-time-code"
            aria-label="6-digit code"
            maxLength={6}
            autoFocus
            {...register("code")}
          />
          {errors.code ? <div className={styles.fieldError}>{errors.code.message}</div> : null}
          {authError ? <div className={styles.errorBanner}>{authError}</div> : null}
          {notice ? <div className={styles.notice}>{notice}</div> : null}

          <Button type="submit" variant="primary" isLoading={isSubmitting} disabled={expiresIn === 0} className={styles.submit}>
            Verify OTP
          </Button>
        </form>

        <div className={styles.footerRow}>
          <button type="button" className={styles.backBtn} onClick={onChangeNumber}>
            ← Change number
          </button>
          <button type="button" className={styles.resendBtn} onClick={onResend} disabled={resendIn > 0 || resending}>
            {resending ? "Sending…" : resendIn > 0 ? `Resend OTP in ${clock(resendIn)}` : "Resend OTP"}
          </button>
        </div>
      </Card>
    </div>
  );
}
