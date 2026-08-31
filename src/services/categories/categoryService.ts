import type { Category } from "@/types/category";

export interface CategoryService {
  list(): Promise<Category[]>;
  setStatus(id: string, status: Category["status"]): Promise<Category>;
}
