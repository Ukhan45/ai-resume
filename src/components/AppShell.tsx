"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { ComingSoon, type FeatureKey } from "@/components/ComingSoon";

/** Header + container for signed-in pages. */
export function AppShell({ children }: { children: React.ReactNode }) {
  const { user, signOut } = useAuth();
  const router = useRouter();

  const pathname = usePathname();
  const [soon, setSoon] = useState<FeatureKey | null>(null);

  async function handleSignOut() {
    await signOut();
    router.replace("/login");
  }

  const navItems = [
    { label: "Dashboard", href: "/dashboard", icon: "grid" },
    { label: "Resume Editor", href: "/resumes/new", icon: "edit" },
    { label: "AI Generator", feature: "generator" as FeatureKey, icon: "sparkles" },
    { label: "Resume Analysis", feature: "analysis" as FeatureKey, icon: "analysis" },
    { label: "Templates", feature: "templates" as FeatureKey, icon: "templates" },
    { label: "Preview & Export", feature: "export" as FeatureKey, icon: "export" },
  ];

  const iconPaths: Record<string, React.ReactNode> = {
    grid: <><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></>,
    edit: <><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L8 18l-4 1 1-4Z"/></>,
    sparkles: <><path d="m12 3-1.5 4.5L6 9l4.5 1.5L12 15l1.5-4.5L18 9l-4.5-1.5Z"/><path d="m5 14-.8 2.2L2 17l2.2.8L5 20l.8-2.2L8 17l-2.2-.8Z"/></>,
    analysis: <><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/><path d="m8 12 2-3 2 2 3-4"/></>,
    templates: <><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/></>,
    export: <><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M7 9h10M7 13h6"/></>,
  };

  return (
    <div className="min-h-screen bg-[#f7f9fd]">
      <aside className="fixed inset-y-0 left-0 z-30 flex w-[216px] flex-col bg-[#182747] text-slate-100">
        <Link href="/dashboard" className="flex h-[74px] items-center gap-2 px-5">
          <div className="relative h-9 w-9 shrink-0">
            <div className="absolute inset-0 rounded-full border-2 border-white/90 text-center text-[9px] font-bold leading-[34px]">AI</div>
            <svg className="absolute -bottom-1 -right-1 h-4 w-4 rounded-full bg-[#5a72d8] p-[2px]" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2">
              <path d="M12 3v18M3 12h18M5.6 5.6l12.8 12.8M18.4 5.6 5.6 18.4"/>
            </svg>
          </div>
          <div>
            <div className="text-[14px] font-semibold leading-tight">ResumeAI</div>
            <div className="mt-0.5 text-[9px] text-slate-300">Career Studio</div>
          </div>
        </Link>

        <nav className="mt-2 space-y-1 px-2">
          {navItems.map((item) => {
            const active = item.href === "/dashboard" ? pathname === "/dashboard" : !!item.href && pathname.startsWith("/resumes");
            const cls = `flex h-9 w-full items-center gap-3 rounded-md px-3 text-[12px] ${active ? "bg-[#243a71] font-semibold text-white" : "text-slate-200 hover:bg-white/5"}`;
            const inner = (
              <>
                <svg viewBox="0 0 24 24" className="h-[15px] w-[15px] shrink-0 fill-none stroke-current" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
                  {iconPaths[item.icon]}
                </svg>
                {item.label}
              </>
            );
            return item.href ? (
              <Link key={item.label} href={item.href} className={cls}>{inner}</Link>
            ) : (
              <button key={item.label} title={`${item.label} (coming soon)`} onClick={() => setSoon(item.feature!)} className={cls}>
                {inner}
                <span className="nav-soon ml-auto rounded bg-white/10 px-1.5 text-[9px] text-slate-300">Soon</span>
              </button>
            );
          })}
        </nav>

        <div className="mt-auto border-t border-white/10 px-3 py-3">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#7047ef] text-[10px] font-bold">
              {user?.displayName?.split(" ").map((n) => n[0]).join("").slice(0, 2).toUpperCase() || "AS"}
            </div>
            <div className="min-w-0 flex-1">
              <div className="truncate text-[11px] font-semibold">{user?.displayName || "Ayasha Siddiqui"}</div>
              <div className="truncate text-[9px] text-slate-400">BS Computer Science</div>
            </div>
            <button aria-label="Sign out" onClick={handleSignOut} className="rounded p-1 text-slate-300 hover:bg-white/10" title="Sign out">
              <svg viewBox="0 0 24 24" className="h-4 w-4 fill-none stroke-current" strokeWidth="2"><path d="M10 17l5-5-5-5M15 12H3"/><path d="M14 3h5a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-5"/></svg>
            </button>
          </div>
        </div>
      </aside>

      <ComingSoon feature={soon} onClose={() => setSoon(null)} />

      <main className="ml-[216px] min-h-screen">{children}</main>
    </div>
  );
}
