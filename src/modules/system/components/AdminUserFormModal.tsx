import { brand } from "@/brands";
import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { ShieldCheck } from "lucide-react";
import { Dialog } from "@/components/ui/Dialog";
import { Input, FieldLabel } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { useSendUserOtp, useVerifyUserOtp } from "@/modules/system/hooks/useUsers";
import { useRbacRoles } from "@/modules/roles/hooks/useRoles";
import { stallAdminApi } from "@/modules/stallManager/api";
import { warehouseCreateService } from "@/services/warehouseCreate/warehouseCreateService";
import type { AdminUserInput } from "@/services/system/usersService";

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (input: AdminUserInput) => void | Promise<void>;
  isLoading: boolean;
}

const MIN_PASSWORD = 8;
const STALL_MANAGER = "stall_manager";

type Step = "details" | "otp";

const selectStyle = {
  width: "100%",
  padding: "8px 10px",
  borderRadius: 6,
  border: "1px solid var(--border)",
  background: "var(--bg)",
  color: "var(--tx)",
  fontSize: "0.875rem",
} as const;

export function AdminUserFormModal({ open, onOpenChange, onSubmit, isLoading }: Props) {
  const [step, setStep] = useState<Step>("details");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [department, setDepartment] = useState("");
  const [role, setRole] = useState("");
  const rbacRoles = useRbacRoles();
  const roleOptions = rbacRoles.data ?? [];
  const scopeOf = (key: string) => roleOptions.find((r) => r.key === key)?.scope;
  const needsDarkStore = (key: string) => scopeOf(key) === "darkstore" || scopeOf(key) === "stall";
  const needsWarehouse = (key: string) => scopeOf(key) === "warehouse";
  const [locationCode, setLocationCode] = useState("");
  const [stallId, setStallId] = useState("");
  const [otp, setOtp] = useState("");
  const [verificationRequestId, setVerificationRequestId] = useState("");
  const [sentTo, setSentTo] = useState("");
  const [error, setError] = useState("");

  const sendOtp = useSendUserOtp();
  const verifyOtp = useVerifyUserOtp();
  const darkStores = useQuery({
    queryKey: ["user-form-dark-stores"],
    queryFn: stallAdminApi.darkStores,
    enabled: open && needsDarkStore(role),
    staleTime: 60_000,
  });
  const warehouses = useQuery({
    queryKey: ["user-form-warehouses"],
    queryFn: () => warehouseCreateService.list(),
    enabled: open && needsWarehouse(role),
    staleTime: 60_000,
  });
  const warehouseOptions = (Array.isArray(warehouses.data) ? warehouses.data : warehouses.data?.data ?? []).filter(
    (item) => item.type !== "dark_store",
  );
  const areaStalls = useQuery({
    queryKey: ["user-form-stalls"],
    queryFn: stallAdminApi.stalls,
    enabled: open && role === STALL_MANAGER && Boolean(locationCode),
    staleTime: 60_000,
  });
  const selectedStore = (darkStores.data ?? []).find((store) => store.code === locationCode);
  const stallOptions = (areaStalls.data ?? []).filter(
    (stall) =>
      stall.darkStoreCode.toLowerCase() === locationCode.toLowerCase() ||
      (selectedStore ? stall.darkStoreId === selectedStore.id : false),
  );

  useEffect(() => {
    if (open) {
      setStep("details");
      setName(""); setEmail(""); setPassword(""); setDepartment(""); setRole(""); setLocationCode(""); setStallId("");
      setOtp(""); setVerificationRequestId(""); setSentTo(""); setError("");
    }
  }, [open]);

  function handleSendOtp(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) { setError("Name is required"); return; }
    if (!email.trim()) { setError("Email is required"); return; }
    if (password.length < MIN_PASSWORD) { setError(`Password must be at least ${MIN_PASSWORD} characters`); return; }
    if (!role) { setError("Choose a role"); return; }
    if ((needsDarkStore(role) || needsWarehouse(role)) && !locationCode) {
      setError(needsWarehouse(role) ? "Choose the warehouse this user will manage" : "Choose the dark store this user will manage");
      return;
    }
    if (role === STALL_MANAGER && !stallId) {
      setError("Choose the container stall this stall manager will manage");
      return;
    }
    setError("");
    sendOtp.mutate(
      { email: email.trim().toLowerCase(), name: name.trim() },
      {
        onSuccess: (res) => {
          setVerificationRequestId(res.verificationRequestId);
          setSentTo(res.sentTo || "");
          setStep("otp");
          if (res.devOtp) setOtp(res.devOtp);
        },
        onError: (err) => setError((err as Error).message),
      },
    );
  }

  function handleVerifyOtp(e: React.FormEvent) {
    e.preventDefault();
    if (!/^\d{6}$/.test(otp)) { setError("Enter the 6-digit code"); return; }
    setError("");
    verifyOtp.mutate({ email: email.trim().toLowerCase(), otp, verificationRequestId }, {
      onSuccess: (res) => {
        const departmentValue = department.trim() || (role === STALL_MANAGER ? "Container Stalls" : "");
        Promise.resolve(
          onSubmit({
            name: name.trim(),
            email: email.trim().toLowerCase(),
            password,
            department: departmentValue || undefined,
            roleId: role,
            emailVerifiedToken: res.emailVerifiedToken,
            ...(locationCode ? { assignedStores: [locationCode], primaryStoreId: locationCode } : {}),
            ...(role === STALL_MANAGER && stallId ? { stallId } : {}),
          }),
        ).catch((err) => setError((err as Error).message));
      },
      onError: (err) => setError((err as Error).message),
    });
  }

  const footerByStep: Record<Step, React.ReactNode> = {
    details: (
      <div style={{ display: "flex", gap: 8, justifyContent: "flex-end" }}>
        <Button size="sm" variant="secondary" onClick={() => onOpenChange(false)} disabled={sendOtp.isPending}>Cancel</Button>
        <Button size="sm" variant="primary" isLoading={sendOtp.isPending} onClick={handleSendOtp as never}>
          Send verification code
        </Button>
      </div>
    ),
    otp: (
      <div style={{ display: "flex", gap: 8, justifyContent: "flex-end" }}>
        <Button size="sm" variant="secondary" onClick={() => setStep("details")} disabled={verifyOtp.isPending || isLoading}>Back</Button>
        <Button size="sm" variant="primary" isLoading={verifyOtp.isPending || isLoading} onClick={handleVerifyOtp as never}>
          Verify and create
        </Button>
      </div>
    ),
  };

  const titleByStep: Record<Step, string> = {
    details: "New admin user",
    otp: "Verify and create",
  };

  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      title={titleByStep[step]}
      description={
        step === "details"
          ? "A 6-digit code is sent to the new user's email. After they share it and you verify it, their user ID and password are emailed to them."
          : `Enter the 6-digit code sent to ${sentTo || email || "the new user"}. It expires in 10 minutes.`
      }
      footer={footerByStep[step]}
    >
      {error ? (
        <div style={{ color: "var(--red-tx, #dc2626)", fontSize: "0.82rem", padding: "8px 12px", background: "var(--red-bg, #fef2f2)", borderRadius: 6, marginBottom: 12 }}>
          {error}
        </div>
      ) : null}

      {step === "details" && (
        <form onSubmit={handleSendOtp} style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <div>
            <FieldLabel>Full name *</FieldLabel>
            <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Priya Sharma" required />
          </div>
          <div>
            <FieldLabel>Email *</FieldLabel>
            <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder={brand.emailPlaceholders.user} required />
          </div>
          <div>
            <FieldLabel>Temporary password *</FieldLabel>
            <Input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder={`Min. ${MIN_PASSWORD} characters`} minLength={MIN_PASSWORD} required />
          </div>
          <div>
            <FieldLabel>Department</FieldLabel>
            <Input value={department} onChange={(e) => setDepartment(e.target.value)} placeholder="e.g. Operations" />
          </div>
          <div>
            <FieldLabel>Role</FieldLabel>
            <select
              value={role}
              onChange={(e) => {
                setRole(e.target.value);
                setLocationCode("");
                setStallId("");
              }}
              style={selectStyle}
              required
            >
              <option value="">{rbacRoles.isLoading ? "Loading roles…" : "Choose a role"}</option>
              {roleOptions.map((r) => <option key={r.key} value={r.key}>{r.name}</option>)}
            </select>
            {rbacRoles.isError ? (
              <div style={{ marginTop: 6, fontSize: "0.78rem", color: "var(--red-tx, #dc2626)" }}>Couldn't load roles.</div>
            ) : null}
          </div>
          {needsDarkStore(role) ? (
            <div>
              <FieldLabel>Dark store *</FieldLabel>
              <select
                value={locationCode}
                onChange={(e) => {
                  setLocationCode(e.target.value);
                  setStallId("");
                }}
                style={selectStyle}
                required
              >
                <option value="">Choose a dark store</option>
                {(darkStores.data ?? []).map((store) => (
                  <option key={store.id} value={store.code}>
                    {store.name} · {store.code}
                  </option>
                ))}
              </select>
            </div>
          ) : null}
          {role === STALL_MANAGER && locationCode ? (
            <div>
              <FieldLabel>Container stall *</FieldLabel>
              <select value={stallId} onChange={(e) => setStallId(e.target.value)} style={selectStyle} required>
                <option value="">Choose a container stall</option>
                {stallOptions.map((stall) => (
                  <option key={stall.id} value={stall.id}>
                    {stall.name} · {stall.code}
                  </option>
                ))}
              </select>
              {!areaStalls.isLoading && stallOptions.length === 0 ? (
                <div style={{ marginTop: 6, fontSize: "0.78rem", color: "var(--tx-muted)" }}>
                  No container stalls are mapped to this dark store yet.
                </div>
              ) : null}
            </div>
          ) : null}
          {needsWarehouse(role) ? (
            <div>
              <FieldLabel>Warehouse *</FieldLabel>
              <select value={locationCode} onChange={(e) => setLocationCode(e.target.value)} style={selectStyle} required>
                <option value="">Choose a warehouse</option>
                {warehouseOptions.map((site) => (
                  <option key={site._id} value={site.code}>
                    {site.name} · {site.code}
                  </option>
                ))}
              </select>
            </div>
          ) : null}
        </form>
      )}

      {step === "otp" && (
        <form onSubmit={handleVerifyOtp} style={{ display: "flex", flexDirection: "column", gap: 14, alignItems: "center" }}>
          <ShieldCheck size={32} style={{ color: "var(--blue-tx, #2563eb)", marginTop: 4 }} />
          <input
            value={otp}
            onChange={(e) => setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))}
            placeholder="000000"
            inputMode="numeric"
            maxLength={6}
            autoFocus
            style={{ width: "100%", padding: "12px 16px", fontSize: "1.5rem", letterSpacing: "0.5em", textAlign: "center", borderRadius: 8, border: "1px solid var(--border)", background: "var(--bg)", color: "var(--tx)" }}
          />
          <button
            type="button"
            onClick={() => {
              setError("");
              sendOtp.mutate(
                { email: email.trim().toLowerCase(), name: name.trim() },
                {
                  onSuccess: (res) => {
                    setVerificationRequestId(res.verificationRequestId);
                    setSentTo(res.sentTo || "");
                    if (res.devOtp) setOtp(res.devOtp);
                  },
                  onError: (err) => setError((err as Error).message),
                },
              );
            }}
            disabled={sendOtp.isPending || isLoading}
            style={{ fontSize: "0.8rem", color: "var(--tx-muted)", background: "none", border: "none", cursor: "pointer", textDecoration: "underline" }}
          >
            Resend code
          </button>
          <div style={{ fontSize: "0.78rem", color: "var(--tx-muted)", textAlign: "center" }}>
            After the code is accepted, {name} receives their user ID and password at {email}.
          </div>
        </form>
      )}

    </Dialog>
  );
}
