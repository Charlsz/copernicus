import Link from "next/link";
import type { ReactNode } from "react";

/** A front-page or archive section: heading, one plain sentence of context, content. */
export function Section({
  title,
  href,
  note,
  children,
  className = "",
}: {
  title: string;
  href?: string;
  note?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section className={`section ${className}`}>
      <div className="section-heading">
        <h2>{href ? <Link href={href}>{title}</Link> : title}</h2>
        {note ? <p>{note}</p> : null}
      </div>
      {children}
    </section>
  );
}

export function Unavailable({ children }: { children: ReactNode }) {
  return <p className="unavailable">{children}</p>;
}
