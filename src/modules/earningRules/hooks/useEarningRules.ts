import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { earningRuleService } from "@/services/earningRules";
import type { EarningRuleAction, CreateEarningRuleInput, UpdateEarningRuleInput } from "@/services/earningRules/earningRuleService";

const KEY = ["earning-rules"];

export function useEarningRules() {
  return useQuery({ queryKey: KEY, queryFn: () => earningRuleService.list() });
}

export function useCreateEarningRule() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: CreateEarningRuleInput) => earningRuleService.create(input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: KEY });
      queryClient.invalidateQueries({ queryKey: ["workforce-earnings", "picker"] });
    },
  });
}

export function useUpdateEarningRule() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: UpdateEarningRuleInput }) => earningRuleService.update(id, input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: KEY });
      queryClient.invalidateQueries({ queryKey: ["workforce-earnings", "picker"] });
    },
  });
}

export function useDeleteEarningRule() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => earningRuleService.remove(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: KEY });
      queryClient.invalidateQueries({ queryKey: ["workforce-earnings", "picker"] });
    },
  });
}

export function useEarningRuleAction() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, action }: { id: string; action: EarningRuleAction }) => earningRuleService.applyAction(id, action),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: KEY });
      queryClient.invalidateQueries({ queryKey: ["workforce-earnings", "picker"] });
    },
  });
}
