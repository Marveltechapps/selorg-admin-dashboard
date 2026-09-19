import { realEarningRuleService } from "@/services/earningRules/earningRuleService.real";
import type { EarningRuleService } from "@/services/earningRules/earningRuleService";

export const earningRuleService: EarningRuleService = realEarningRuleService;
