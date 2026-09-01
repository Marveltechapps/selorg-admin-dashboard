import { api } from "@/lib/apiClient";
import type { Category, CategoryFormInput } from "@/types/category";
import type { CategoryService } from "./categoryService";

export const realCategoryService: CategoryService = {
  async list(): Promise<Category[]> {
    const res = await api.get<{ list?: Category[] } | Category[]>("/api/v1/customer/admin/categories");
    if (Array.isArray(res)) return res;
    return (res as { list?: Category[] }).list ?? [];
  },

  async setStatus(id: string, status: Category["status"]): Promise<Category> {
    return api.put<Category>(`/api/v1/customer/admin/categories/${id}`, { status });
  },

  async create(input: CategoryFormInput): Promise<Category> {
    return api.post<Category>("/api/v1/customer/admin/categories", input);
  },

  async update(id: string, input: Partial<CategoryFormInput>): Promise<Category> {
    return api.put<Category>(`/api/v1/customer/admin/categories/${id}`, input);
  },

  async remove(id: string): Promise<void> {
    await api.delete(`/api/v1/customer/admin/categories/${id}`);
  },
};
