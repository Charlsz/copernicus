"use client";

import { Globe, House, Images, Mountain, Orbit, Telescope } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

const DONATION_URL =
  "https://buy.polar.sh/polar_cl_lRqpAUUgZ7MQaNPxCzu6bdqjbGyRbPCPy830s1tCXVl";

function OrbitMotion() {
  return (
    <span aria-hidden="true" className="orbit-motion">
      <span className="orbit-motion-core" />
      <span className="orbit-motion-dot" />
    </span>
  );
}

const items: Array<{ href: string; label: string; short: string; icon: ReactNode }> = [
  { href: "/", label: "Today", short: "Today", icon: <House aria-hidden="true" /> },
  { href: "/apod", label: "Picture of the day", short: "Picture", icon: <Telescope aria-hidden="true" /> },
  { href: "/earth", label: "Earth", short: "Earth", icon: <Globe aria-hidden="true" /> },
  { href: "/mars", label: "Mars", short: "Mars", icon: <Mountain aria-hidden="true" /> },
  { href: "/near-earth", label: "Near Earth", short: "Near", icon: <OrbitMotion /> },
  { href: "/exoplanets", label: "Exoplanets", short: "Planets", icon: <Orbit aria-hidden="true" /> },
  { href: "/image-library", label: "Image Library", short: "Images", icon: <Images aria-hidden="true" /> },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="sidebar">
      <Link className="sidebar-brand" href="/" aria-label="Copernicus home">
        <Image alt="" className="brand-light" height={40} src="/copernicus.png" width={40} />
        <Image alt="" className="brand-dark" height={40} src="/copernicus_black.png" width={40} />
      </Link>
      <nav className="feature-nav" aria-label="Sections">
        {items.map((item) => (
          <Link
            aria-current={pathname === item.href ? "page" : undefined}
            aria-label={item.label}
            className="nav-item"
            href={item.href}
            key={item.href}
          >
            {item.icon}
            <span className="nav-label">{item.label}</span>
            <span className="nav-short">{item.short}</span>
          </Link>
        ))}
      </nav>
      <a className="donate-link" href={DONATION_URL} rel="noopener noreferrer" target="_blank">
        Support Copernicus
      </a>
    </aside>
  );
}
