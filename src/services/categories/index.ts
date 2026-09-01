import { mockCategoryService } from "@/services/categories/categoryService.mock";
import { realCategoryService } from "@/services/categories/categoryService.real";
import type { CategoryService } from "@/services/categories/categoryService";

const USE_MOCKS = import.meta.env["VITE_USE_MOCKS"] !== "false";

export const categoryService: CategoryService = USE_MOCKS ? mockCategoryService : realCategoryService;
