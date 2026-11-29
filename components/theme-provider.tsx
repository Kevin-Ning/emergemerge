import type { ReactNode } from "react";

// The site currently uses a fixed light theme. Avoid injecting a client-side
// theme bootstrap script until a user-selectable theme is introduced.
export function ThemeProvider({ children }: { children: ReactNode }) {
  return <>{children}</>;
}
