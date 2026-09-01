import { mockEarningRuleService } from "@/services/earningRules/earningRuleService.mock";
import { realEarningRuleService } from "@/services/earningRules/earningRuleService.real";
import type { EarningRuleService } from "@/services/earningRules/earningRuleService";

const USE_MOCKS = import.meta.env["VITE_USE_MOCKS"] !== "false";

export const earningRuleService: EarningRuleService = USE_MOCKS ? mockEarningRuleService : realEarningRuleService;
