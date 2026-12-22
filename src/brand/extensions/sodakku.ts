/**
 * Sodakku-only UI added to shared pages (selected by the `@active-brand-extensions`
 * alias; the Selorg build never imports this file).
 */
import type { ComponentType } from "react";
import { ProfitSharePanel } from "@/modules/commerce/profitShare/ProfitSharePanel";

export const PaymentsExtension: ComponentType | null = ProfitSharePanel;
