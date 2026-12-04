"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, Mic, ScanSearch, UserRound } from "lucide-react";

import { cn } from "@/lib/utils";

const links = [
  { href: "/", label: "Dashboard", icon: LayoutDashboard },
  { href: "/interview", label: "Interviews", icon: Mic },
  { href: "/ats", label: "ATS Tracker", icon: ScanSearch },
  { href: "/profile", label: "Profile", icon: UserRound },
];

const NavLinks = () => {
  const pathname = usePathname();

  return (
    <nav aria-label="Main">
      <ul className="nav-links">
        {links.map(({ href, label, icon: Icon }) => {
          const active = href === "/" ? pathname === "/" : pathname.startsWith(href);

          return (
            <li key={href}>
              <Link
                href={href}
                aria-current={active ? "page" : undefined}
                className={cn("nav-link", active && "nav-link-active")}
              >
                <Icon className="size-4" aria-hidden />
                <span className="max-sm:sr-only">{label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
};

export default NavLinks;
