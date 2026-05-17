"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Moon,
  BookOpen,
  UtensilsCrossed,
  Footprints,
  Sparkles,
} from "lucide-react";

const NAV = [
  { href: "/", label: "Dashboard", icon: LayoutDashboard },
  { href: "/sleep", label: "Yuxu", icon: Moon },
  { href: "/books", label: "Kitablar", icon: BookOpen },
  { href: "/nutrition", label: "Qidalanma", icon: UtensilsCrossed },
  { href: "/activity", label: "Aktivlik", icon: Footprints },
  { href: "/ai", label: "AI Köməkçi", icon: Sparkles },
];

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="w-60 shrink-0 border-r border-bg-border bg-bg-card p-4 hidden md:flex flex-col gap-2">
      <div className="px-2 py-4">
        <div className="text-lg font-bold leading-tight">Orkhan</div>
        <div className="text-xs text-zinc-500">Live Life</div>
      </div>
      <nav className="flex flex-col gap-1">
        {NAV.map(({ href, label, icon: Icon }) => {
          const active = href === "/" ? pathname === "/" : pathname.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              className={`flex items-center gap-3 px-3 py-2 rounded-xl text-sm transition-colors ${
                active
                  ? "bg-accent text-white"
                  : "text-zinc-300 hover:bg-bg-elev hover:text-white"
              }`}
            >
              <Icon size={16} />
              {label}
            </Link>
          );
        })}
      </nav>
      <div className="mt-auto px-2 py-3 text-[11px] text-zinc-500 leading-relaxed">
        AI ilə həyatını idarə et
      </div>
    </aside>
  );
}
