"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, ClipboardList, TrendingUp, User } from "lucide-react";
import { cn } from "@/lib/utils";

const navItems = [
  { href: "/customer/dashboard", label: "Start", icon: Home },
  { href: "/customer/plans", label: "Pläne", icon: ClipboardList },
  { href: "/customer/progress", label: "Fortschritt", icon: TrendingUp },
  { href: "/customer/profile", label: "Profil", icon: User },
];

export function BottomNav() {
  const pathname = usePathname();

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 bg-background/90 backdrop-blur-xl border-t border-border/60">
      <div className="mx-auto flex max-w-md items-center justify-around px-1 pb-safe">
        {navItems.map((item) => {
          const isActive =
            pathname === item.href ||
            (item.href !== "/customer/dashboard" && pathname.startsWith(item.href + "/")) ||
            (item.href === "/customer/dashboard" && pathname === "/customer/dashboard");

          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "relative flex flex-col items-center gap-1 px-4 py-3 min-w-[56px] transition-colors duration-200",
                isActive
                  ? "text-brand-600 dark:text-brand-400"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              {/* Active dot indicator above icon */}
              <span
                className={cn(
                  "absolute top-1.5 left-1/2 -translate-x-1/2 w-4 h-0.5 rounded-full transition-all duration-300",
                  isActive ? "bg-brand-600 dark:bg-brand-400 opacity-100" : "opacity-0"
                )}
              />
              <item.icon
                className={cn(
                  "h-5 w-5 transition-colors duration-200",
                  isActive && "stroke-[2.5]"
                )}
              />
              <span
                className={cn(
                  "text-[10px] font-medium leading-none",
                  isActive ? "font-semibold" : ""
                )}
              >
                {item.label}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
