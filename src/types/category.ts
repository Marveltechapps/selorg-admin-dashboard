import type { Badge } from "@/types/common";

export interface Category {
  id: string;
  name: string;
  parentId: string | null;
  products: number;
  sortOrder: number;
  updated: string;
  status: Badge;
}
