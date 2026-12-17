import type { ReactNode } from "react";
import { LocalDateTime } from "./LocalDateTime";
import { ThemeToggle } from "./ThemeToggle";

export function PageHeader({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <header className="page-header">
      <div className="page-header-copy">
        <h1>{title}</h1>
        {children ? <p>{children}</p> : null}
      </div>
      <div className="header-tools">
        <LocalDateTime />
        <ThemeToggle />
      </div>
    </header>
  );
}
