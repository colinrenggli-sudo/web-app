"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, TrendingUp, Dumbbell, CalendarDays } from "lucide-react";
import { cn } from "@/lib/utils";

const navItems = [
  { href: "/customer/dashboard", label: "Start", icon: Home },
  { href: "/customer/courses", label: "Kurse", icon: Dumbbell },
  { href: "/customer/progress", label: "Fortschritt", icon: TrendingUp },
  { href: "/customer/profile", label: "Kalender", icon: CalendarDays },
];

export function BottomNav() {
  const pathname = usePathname();

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 bg-white/90 backdrop-blur-xl border-t border-gray-100/80">
      <div className="mx-auto flex max-w-md items-center justify-around px-2">
        {navItems.map((item) => {
          const isActive =
            pathname === item.href || pathname.startsWith(item.href + "/");
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "relative flex flex-col items-center gap-0.5 px-4 py-2.5 text-[11px] font-medium transition-all duration-200",
                isActive
                  ? "text-violet-600"
                  : "text-gray-400 hover:text-gray-600"
              )}
            >
              {isActive && (
                <span className="absolute -top-0.5 left-1/2 -translate-x-1/2 w-5 h-0.5 bg-violet-600 rounded-full" />
              )}
              <span
                className={cn(
                  "flex items-center justify-center rounded-xl transition-all duration-200",
                  isActive
                    ? "bg-violet-100 text-violet-600 px-4 py-1.5"
                    : "px-3 py-1"
                )}
              >
                <item.icon className={cn("h-5 w-5", isActive && "stroke-[2.5]")} />
                {isActive && (
                  <span className="ml-1.5 text-xs font-semibold">{item.label}</span>
                )}
              </span>
              {!isActive && (
                <span className="text-[10px]">{item.label}</span>
              )}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
