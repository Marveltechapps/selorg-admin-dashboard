import { describe, expect, it, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor, within } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

const api = vi.hoisted(() => ({ get: vi.fn(), getPaged: vi.fn(), post: vi.fn(), put: vi.fn(), patch: vi.fn() }));
const perms = vi.hoisted(() => ({ allowed: true }));
vi.mock("@/lib/apiClient", () => ({ api }));
vi.mock("@/hooks/usePermission", () => ({ usePermission: () => ({ can: () => perms.allowed }) }));

import { ProfitSharePanel } from "./ProfitSharePanel";
import { percentError, payoutText } from "./profitShare.utils";

const settings = { enabled: true, percent: 5, minPercent: 5, maxPercent: 10, updatedBy: "", updatedAt: null };
const summary = { payableAmount: 12.5, payableCount: 2, paidAmount: 0, paidCount: 0, reversedCount: 0, recoveryDueAmount: 0, recoveryDueCount: 0, ordersWithMissingCost: 1 };
const row = (id: string, extra: Record<string, unknown> = {}) => ({
  id, orderId: `o${id}`, orderNumber: `SDK-${id}`, status: "earned", percent: 5, profit: 100, refundedAmount: 0,
  shareAmount: 5, paidAmount: 0, missingCostLines: 0, earnedAt: "2026-12-20T10:00:00Z", paidAt: null, paidBy: "",
  paymentReference: "", payoutDestination: "", reversalReason: "",
  payoutAccount: { method: "upi", accountHolderName: "Asha K", upiId: "asha@okbank", accountNumber: "", ifsc: "", bankName: "" },
  ...extra,
});

function renderPanel() {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(<QueryClientProvider client={qc}><ProfitSharePanel /></QueryClientProvider>);
}

beforeEach(() => {
  perms.allowed = true;
  vi.clearAllMocks();
  api.get.mockImplementation(async (url: string) => (url.endsWith("/settings") ? settings : summary));
  api.getPaged.mockResolvedValue({
    data: [row("1"), row("2", { payoutAccount: null, missingCostLines: 2 })],
    pagination: { total: 2, page: 1, limit: 25, totalPages: 1, hasNextPage: false },
  });
  api.post.mockResolvedValue({ paid: 1, results: [{ id: "1", ok: true }] });
  api.put.mockImplementation(async (_u: string, body: { percent: number; enabled: boolean }) => ({ ...settings, ...body }));
});

describe("profit share helpers", () => {
  it("accepts only 5–10% with two decimals", () => {
    expect(percentError("5")).toBe("");
    expect(percentError("7.25")).toBe("");
    expect(percentError("4.9")).toMatch(/between 5% and 10%/);
    expect(percentError("11")).toMatch(/between/);
    expect(percentError("6.125")).toMatch(/two decimals/);
    expect(percentError("")).toMatch(/number/);
  });

  it("describes payout accounts", () => {
    expect(payoutText({ method: "upi", accountHolderName: "A", upiId: "a@ok", accountNumber: "", ifsc: "", bankName: "" })).toBe("UPI a@ok");
    expect(payoutText({ method: "bank", accountHolderName: "A", upiId: "", accountNumber: "1234", ifsc: "HDFC0001234", bankName: "HDFC" })).toBe("HDFC A/c 1234 · IFSC HDFC0001234");
  });
});

describe("ProfitSharePanel", () => {
  it("lists shares to pay and flags missing payout accounts and cost prices", async () => {
    renderPanel();
    expect(await screen.findByText("SDK-1")).toBeInTheDocument();
    expect(screen.getByText("UPI asha@okbank")).toBeInTheDocument();
    expect(screen.getByText("No bank / UPI added yet")).toBeInTheDocument();
    expect(screen.getByText("2 item(s) without cost price")).toBeInTheDocument();
    // Only the row with a payout account can be selected.
    expect(screen.getByLabelText("Select SDK-2")).toBeDisabled();
  });

  it("marks a share paid only with a transaction reference", async () => {
    renderPanel();
    fireEvent.click(await screen.findByRole("button", { name: "Mark paid" }));
    const dialog = await screen.findByRole("dialog");
    const confirm = within(dialog).getByRole("button", { name: "Mark paid" });
    expect(confirm).toBeDisabled();
    fireEvent.change(within(dialog).getByPlaceholderText(/UTR/), { target: { value: "UTR778899" } });
    expect(confirm).toBeEnabled();
    fireEvent.click(confirm);
    await waitFor(() =>
      expect(api.post).toHaveBeenCalledWith("/api/v1/admin/finance/profit-share/shares/mark-paid", { ids: ["1"], paymentReference: "UTR778899" }),
    );
  });

  it("saves a new percent within 5–10 and refuses one outside", async () => {
    renderPanel();
    const input = await screen.findByLabelText("Profit share percent");
    const save = screen.getByRole("button", { name: "Save" });
    fireEvent.change(input, { target: { value: "12" } });
    expect(save).toBeDisabled();
    fireEvent.change(input, { target: { value: "8" } });
    expect(save).toBeEnabled();
    fireEvent.click(save);
    await waitFor(() => expect(api.put).toHaveBeenCalledWith("/api/v1/admin/finance/profit-share/settings", { percent: 8, enabled: true }));
  });

  it("hides pay and edit actions without permission", async () => {
    perms.allowed = false;
    renderPanel();
    await screen.findByText("SDK-1");
    expect(screen.queryByRole("button", { name: "Mark paid" })).toBeNull();
    expect(screen.queryByRole("button", { name: "Save" })).toBeNull();
    expect(screen.getByLabelText("Profit share percent")).toBeDisabled();
  });
});
