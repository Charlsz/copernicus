"use client";

import type { PointerEvent, ReactNode } from "react";

/** Download link whose colours bloom from wherever the pointer enters. */
export function FlairButton({ href, label, children }: { href: string; label: string; children: ReactNode }) {
  function track(event: PointerEvent<HTMLAnchorElement>) {
    const box = event.currentTarget.getBoundingClientRect();
    event.currentTarget.style.setProperty("--x", `${event.clientX - box.left}px`);
    event.currentTarget.style.setProperty("--y", `${event.clientY - box.top}px`);
  }
  return (
    <a
      aria-label={label}
      className="icon-button flair-button"
      download
      href={href}
      onPointerEnter={track}
      onPointerMove={track}
      title={label}
    >
      <i aria-hidden="true" />
      <i aria-hidden="true" />
      <i aria-hidden="true" />
      <i aria-hidden="true" />
      {children}
    </a>
  );
}
