"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Activity, BarChart3, BrainCircuit, LayoutDashboard } from "lucide-react";
import { ReactNode } from "react";

const navigation = [
  { href: "/", label: "Dashboard", icon: LayoutDashboard },
  { href: "/prediction", label: "Student Prediction", icon: BrainCircuit },
  { href: "/analytics", label: "Analytics", icon: BarChart3 }
];

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();

  return (
    <div className="min-h-screen">
      <div className="mx-auto flex min-h-screen w-full max-w-[1600px] flex-col px-4 py-4 sm:px-6 lg:flex-row lg:px-8">
        <aside className="glass-panel mb-4 flex w-full flex-col rounded-[28px] border border-white/50 p-5 shadow-soft lg:mb-0 lg:w-80 lg:p-6">
          <div className="mb-8 flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-950 text-white shadow-lg shadow-sky-500/20">
              <Activity className="h-6 w-6" />
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.24em] text-sky-700">ML Risk Platform</p>
              <h1 className="text-xl font-semibold text-slate-950">Student Performance</h1>
            </div>
          </div>

          <nav className="space-y-2">
            {navigation.map((item) => {
              const Icon = item.icon;
              const active = pathname === item.href;

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-medium transition ${
                    active
                      ? "bg-slate-950 text-white shadow-lg shadow-slate-900/15"
                      : "text-slate-600 hover:bg-white/80 hover:text-slate-900"
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="mt-auto rounded-[24px] bg-slate-950 p-5 text-white">
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-sky-300">Operational Insight</p>
            <h2 className="mt-3 text-lg font-semibold">Keep interventions timely.</h2>
            <p className="mt-2 text-sm text-slate-300">
              Blend assessment signals, attendance, and engagement in one decision workspace.
            </p>
          </div>
        </aside>

        <main className="flex-1 lg:pl-6">
          <div className="glass-panel min-h-full rounded-[32px] border border-white/60 p-4 shadow-soft sm:p-6 lg:p-8">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
