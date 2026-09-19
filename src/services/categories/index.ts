import { realCategoryService } from "@/services/categories/categoryService.real";
import type { CategoryService } from "@/services/categories/categoryService";

export const categoryService: CategoryService = realCategoryService;
