import { QueryClient } from "@tanstack/react-query";

/** One client for the app so sign-in and sign-out can drop every cached response. */
export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      retry: (failureCount, error) => {
        const code = (error as Error & { code?: string })?.code;
        if (code === "PERMISSION_DENIED" || code === "AUTH_REQUIRED") return false;
        return failureCount < 1;
      },
      refetchOnWindowFocus: false,
    },
  },
});
