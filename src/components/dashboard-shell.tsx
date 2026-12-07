"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Activity,
  FileText,
  Home,
  LayoutDashboard,
  LogOut,
  Megaphone,
  Menu,
  PackageCheck,
  PlusCircle,
  User,
  Users,
  X,
} from "lucide-react";
import { BrandMark } from "./brand-mark";
import type { PublicProfile } from "@/lib/types";
import { cn } from "@/lib/utils";

interface NavItem {
  href: string;
  label: string;
  shortLabel: string;
  icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
  roles: Array<"admin" | "panitia" | "peserta">;
  group: string;
}

const NAV_ITEMS: NavItem[] = [
  { href: "/dashboard", label: "Ringkasan", shortLabel: "Ringkasan", icon: LayoutDashboard, roles: ["admin", "panitia", "peserta"], group: "Utama" },
  { href: "/dashboard/daftar", label: "Daftar & request daging", shortLabel: "Daftar", icon: PlusCircle, roles: ["peserta"], group: "Utama" },
  { href: "/dashboard/pengumuman", label: "Pengumuman & rekap RT", shortLabel: "Rekap RT", icon: Megaphone, roles: ["peserta", "panitia", "admin"], group: "Utama" },

  { href: "/dashboard/pengantaran", label: "Packing & pengantaran", shortLabel: "Pengantaran", icon: PackageCheck, roles: ["panitia", "admin"], group: "Operasional" },
  { href: "/dashboard/hewan", label: "Data hewan & status", shortLabel: "Hewan", icon: Activity, roles: ["admin"], group: "Operasional" },

  { href: "/dashboard/pengguna", label: "Akun & wilayah", shortLabel: "Akun", icon: Users, roles: ["admin"], group: "Administrasi" },
  { href: "/dashboard/audit", label: "Log audit & pengaturan", shortLabel: "Audit", icon: FileText, roles: ["admin"], group: "Administrasi" },

  { href: "/dashboard/profil", label: "Profil saya", shortLabel: "Profil", icon: User, roles: ["admin", "panitia", "peserta"], group: "Akun" },
];

const ROLE_LABELS: Record<string, string> = {
  admin: "Administrator",
  panitia: "Panitia distribusi",
  peserta: "Peserta qurban",
};

export function DashboardShell({
  user,
  title,
  subtitle,
  actions,
  children,
}: {
  user: PublicProfile;
  title: string;
  subtitle?: string;
  actions?: React.ReactNode;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);

  const allowedItems = NAV_ITEMS.filter((item) => item.roles.includes(user.roleId));
  const groups = Array.from(new Set(allowedItems.map((i) => i.group)));
  const useBottomBar = user.roleId === "panitia" || user.roleId === "peserta";

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between p-4">
      <div>
        <div className="flex items-center justify-between px-2 pb-4 border-b border-hairline">
          <BrandMark href="/" />
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            className="lg:hidden rounded-tag p-1 text-ink-muted hover:text-ink"
            aria-label="Tutup menu"
          >
            <X className="h-4 w-4" strokeWidth={1.5} />
          </button>
        </div>

        <nav className="mt-2" aria-label="Menu dashboard">
          {groups.map((groupName) => (
            <div key={groupName}>
              <p className="mt-6 mb-2 px-2.5 text-[12px] font-medium text-ink-muted">
                {groupName}
              </p>
              <div className="space-y-1">
                {allowedItems
                  .filter((i) => i.group === groupName)
                  .map((item) => {
                    const Icon = item.icon;
                    const active =
                      item.href === "/dashboard"
                        ? pathname === "/dashboard"
                        : pathname.startsWith(item.href);
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        prefetch={true}
                        onClick={() => setMobileOpen(false)}
                        className={cn(
                          "flex h-9 items-center gap-2.5 rounded-control px-2.5 text-[14px] transition-colors duration-150 ease-unslop",
                          active
                            ? "bg-raised font-medium text-ink border border-hairline"
                            : "text-ink-secondary hover:bg-raised/60 hover:text-ink"
                        )}
                      >
                        <Icon
                          className={cn(
                            "h-4 w-4 shrink-0",
                            active ? "text-terracotta" : "text-ink-muted"
                          )}
                          strokeWidth={1.5}
                        />
                        <span className="truncate">{item.label}</span>
                      </Link>
                    );
                  })}
              </div>
            </div>
          ))}
        </nav>
      </div>

      <div className="space-y-3 border-t border-hairline pt-4">
        <div className="px-2">
          <p className="truncate text-[13px] font-medium text-ink">{user.fullName}</p>
          <p className="text-[12px] text-ink-muted">{ROLE_LABELS[user.roleId]}</p>
        </div>
        <div className="flex items-center gap-1">
          <Link
            href="/"
            className="flex h-8 flex-1 items-center gap-2 rounded-control px-2.5 text-[13px] text-ink-secondary hover:bg-raised hover:text-ink transition-colors duration-150 ease-unslop"
          >
            <Home className="h-4 w-4 text-ink-muted shrink-0" strokeWidth={1.5} />
            Beranda
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="flex h-8 items-center gap-1.5 rounded-control px-2.5 text-[13px] text-ink-secondary hover:bg-status-negativeBg hover:text-status-negative transition-colors duration-150 ease-unslop"
          >
            <LogOut className="h-4 w-4 shrink-0" strokeWidth={1.5} />
            Keluar
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="dashboard-theme min-h-screen bg-canvas text-ink flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-[256px] shrink-0 border-r border-hairline bg-card sticky top-0 h-screen overflow-y-auto print:hidden">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer (Admin only — Panitia & Peserta use Bottom Bar) */}
      {!useBottomBar && mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden print:hidden">
          <div
            className="fixed inset-0 bg-ink/25"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative z-10 w-[264px] bg-card border-r border-hairline h-full overflow-y-auto">
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-30 flex min-h-16 items-center justify-between gap-3 border-b border-hairline bg-card px-4 py-3 sm:px-6 md:px-8 print:hidden">
          <div className="flex items-center gap-3 min-w-0">
            {!useBottomBar && (
              <button
                type="button"
                onClick={() => setMobileOpen(true)}
                aria-label="Buka menu navigasi"
                className="lg:hidden inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-control border border-hairline bg-card text-ink"
              >
                <Menu className="h-4 w-4" strokeWidth={1.5} />
              </button>
            )}
            <div className="min-w-0">
              <h1 className="truncate text-[17px] md:text-[20px] font-medium tracking-[-0.01em] text-ink">
                {title}
              </h1>
              {subtitle && (
                <p className="truncate text-[12px] md:text-[13px] text-ink-muted">{subtitle}</p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {actions && <div className="hidden sm:flex items-center gap-2">{actions}</div>}
            {useBottomBar && (
              <Link
                href="/"
                aria-label="Kembali ke beranda"
                className="lg:hidden inline-flex h-9 w-9 items-center justify-center rounded-control border border-hairline bg-raised text-ink-secondary hover:text-ink"
              >
                <Home className="h-4 w-4" strokeWidth={1.5} />
              </Link>
            )}
          </div>
        </header>

        <main
          className={cn(
            "flex-1 mx-auto w-full max-w-[1440px] px-4 py-5 sm:px-6 md:px-8 md:py-8 print:p-0",
            useBottomBar && "pb-24 lg:pb-8"
          )}
        >
          {actions && <div className="sm:hidden mb-4 flex flex-wrap gap-2 print:hidden">{actions}</div>}
          {children}
        </main>
      </div>

      {/* Mobile Bottom Navigation Bar for Panitia Distribusi & Peserta */}
      {useBottomBar && (
        <nav
          aria-label="Navigasi bawah mobile"
          className="fixed bottom-0 inset-x-0 z-40 h-16 border-t border-hairline bg-card shadow-[0_-2px_10px_rgba(31,27,22,0.06)] lg:hidden print:hidden"
        >
          <div className="grid h-full grid-cols-4">
            {allowedItems.map((item) => {
              const Icon = item.icon;
              const active =
                item.href === "/dashboard"
                  ? pathname === "/dashboard"
                  : pathname.startsWith(item.href);
              const labelText =
                user.roleId === "peserta" && item.href === "/dashboard/pengumuman"
                  ? "Pengumuman"
                  : item.shortLabel;

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  prefetch={true}
                  className={cn(
                    "relative flex flex-col items-center justify-center gap-1 px-1 text-[11px] transition-colors duration-150 ease-unslop",
                    active ? "text-terracotta font-medium" : "text-ink-muted hover:text-ink"
                  )}
                >
                  {active && (
                    <span
                      aria-hidden="true"
                      className="absolute top-0 inset-x-4 h-[2px] rounded-b-full bg-terracotta"
                    />
                  )}
                  <Icon className="h-[18px] w-[18px]" strokeWidth={1.5} />
                  <span className="truncate max-w-full">{labelText}</span>
                </Link>
              );
            })}
          </div>
        </nav>
      )}
    </div>
  );
}
