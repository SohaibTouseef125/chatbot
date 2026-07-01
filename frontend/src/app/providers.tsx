"use client";

import { AuthProvider } from "@/store/auth";
import { ThemeProvider } from "@/store/theme";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider>
      <AuthProvider>{children}</AuthProvider>
    </ThemeProvider>
  );
}
