import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/apiClient";

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
  category: string;
  order: number;
  isActive: boolean;
  helpfulCount: number;
  notHelpfulCount: number;
}

const FAQ_CATEGORIES = ["Orders", "Payments", "Delivery", "Wallet", "Refunds", "Account", "Offers", "Technical Issues"];
export { FAQ_CATEGORIES };

export function useFaqs() {
  return useQuery({
    queryKey: ["faqs"],
    queryFn: async (): Promise<FaqItem[]> => {
      const res = await api.get<FaqItem[] | { data: FaqItem[] }>("/api/v1/admin/support/faqs");
      if (Array.isArray(res)) return res.map(normalise);
      return ((res as { data: FaqItem[] }).data ?? []).map(normalise);
    },
  });
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function normalise(raw: any): FaqItem {
  return {
    id: String(raw._id ?? raw.id ?? ""),
    question: String(raw.question ?? ""),
    answer: String(raw.answer ?? ""),
    category: String(raw.category ?? ""),
    order: Number(raw.order ?? 0),
    isActive: Boolean(raw.isActive !== false),
    helpfulCount: Number(raw.helpfulCount ?? 0),
    notHelpfulCount: Number(raw.notHelpfulCount ?? 0),
  };
}

export interface FaqInput {
  question: string;
  answer: string;
  category: string;
  order?: number;
  isActive?: boolean;
}

export function useCreateFaq() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: FaqInput) => api.post<FaqItem>("/api/v1/admin/support/faqs", input),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["faqs"] }),
  });
}

export function useUpdateFaq(id: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: Partial<FaqInput>) => api.patch<FaqItem>(`/api/v1/admin/support/faqs/${id}`, input),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["faqs"] }),
  });
}

export function useDeleteFaq() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => api.delete(`/api/v1/admin/support/faqs/${id}`),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["faqs"] }),
  });
}
