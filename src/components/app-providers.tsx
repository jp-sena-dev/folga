"use client";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toast } from "radix-ui";
import { useState, type ReactNode } from "react";
import { useSendChangesBeforeLeaving } from "@/hooks/use-save-status";
import { useApplyTheme } from "@/hooks/use-theme";

export function AppProviders({ children }: { children: ReactNode }) {
  const [queryClient] = useState(() => new QueryClient());
  return (
    <QueryClientProvider client={queryClient}>
      <BackgroundTasks />
      <Toast.Provider label="Aviso" swipeDirection="down" duration={8000}>
        {children}
        <Toast.Viewport
          label="Avisos ({hotkey})"
          className="fixed inset-x-0 bottom-20 z-30 mx-auto w-full max-w-xl p-4 empty:hidden"
        />
      </Toast.Provider>
    </QueryClientProvider>
  );
}

function BackgroundTasks() {
  useApplyTheme();
  useSendChangesBeforeLeaving();
  return null;
}
