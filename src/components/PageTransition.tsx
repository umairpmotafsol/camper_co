import { ViewTransition } from "react";

/**
 * Animates a page in and out on route changes (Link and router.push). Goes in each page, not a
 * layout: layouts stay mounted, so their enter and exit never fire. The CSS lives in base.css.
 */
export function PageTransition({ children }: { children: React.ReactNode }) {
  return (
    <ViewTransition enter="page-in" exit="page-out" default="none">
      {children}
    </ViewTransition>
  );
}
