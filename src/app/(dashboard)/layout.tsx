"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { type ReactNode, useEffect, useMemo, useState } from "react";
import { Home, LogOut, Package, Users } from "lucide-react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useFetch } from "@/hooks/useFetch";

type UserInfoResponse = {
  user: {
    id: number;
    userName: string;
    phone: string;
  };
};

const navItems = [
  { href: "/", label: "首页", icon: Home },
  { href: "/products", label: "产品管理", icon: Package },
  { href: "/contacts", label: "联系人管理", icon: Users },
];

export default function DashboardLayout({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [token, setToken] = useState<string | null>(null);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    let active = true;
    (async () => {
      const Storages = (await import("js-storage")).default;
      const stored = Storages.localStorage.get("authToken");
      if (!active) return;
      if (typeof stored === "string" && stored.trim()) {
        setToken(stored);
        setChecking(false);
      } else {
        router.replace("/login");
      }
    })();
    return () => {
      active = false;
    };
  }, [router]);

  const { data, status } = useFetch<UserInfoResponse>(
    token ? "/api/user-info" : null,
    token
      ? {
          headers: { Authorization: `Bearer ${token}` },
        }
      : undefined,
    { deps: [token] }
  );

  useEffect(() => {
    if (status === 401) {
      (async () => {
        const Storages = (await import("js-storage")).default;
        Storages.localStorage.remove("authToken");
        router.replace("/login");
      })();
    }
  }, [status, router]);

  const userName = data?.user.userName ?? "管理员";

  const menu = useMemo(
    () =>
      navItems.map(({ href, label, icon: Icon }) => {
        const active = pathname === href;
        return (
          <Link
            key={href}
            href={href}
            className={cn(
              "flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-semibold transition",
              "text-slate-200 hover:bg-white/10 hover:text-white",
              active && "bg-white/15 text-white ring-1 ring-white/20"
            )}
          >
            <Icon className="h-4 w-4" />
            {label}
          </Link>
        );
      }),
    [pathname]
  );

  const handleLogout = async () => {
    const Storages = (await import("js-storage")).default;
    Storages.localStorage.remove("authToken");
    router.replace("/login");
  };

  if (checking && !token) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-950 text-slate-100">
        <div className="rounded-2xl border border-white/10 bg-white/5 px-6 py-4 text-sm text-slate-200 shadow-lg backdrop-blur">
          正在检查登录状态...
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-50 lg:pl-64">
      <aside className="hidden lg:fixed lg:inset-y-0 lg:left-0 lg:flex lg:w-64 lg:flex-col lg:overflow-y-auto border-r border-white/10 bg-slate-950/90 p-5 shadow-2xl backdrop-blur">
        <div className="mb-6 space-y-2">
          <p className="text-xs uppercase tracking-[0.2em] text-emerald-200/80">
            系统管理后台
          </p>
          <p className="text-lg font-bold text-white">Control Center</p>
        </div>
        <nav className="flex flex-1 flex-col gap-1">{menu}</nav>
        <div className="mt-auto space-y-2 rounded-xl border border-white/10 bg-white/5 p-4 text-sm text-slate-200">
          <p className="font-semibold text-white">欢迎，{userName}</p>
          <p className="text-xs text-slate-400">保持 token 有效即可访问各模块</p>
        </div>
      </aside>

      <div className="min-h-screen">
        <header className="sticky top-0 z-10 border-b border-white/10 bg-slate-950/80 px-4 py-3 shadow backdrop-blur">
          <div className="mx-auto flex max-w-6xl items-center justify-between gap-3">
            <div className="flex items-center gap-3 lg:hidden">
              <p className="text-sm font-semibold text-emerald-100">系统管理后台</p>
            </div>
            <div className="hidden items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-3 py-1.5 text-xs text-slate-200 lg:flex">
              <span className="h-2 w-2 rounded-full bg-emerald-400" />
              {userName}
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="secondary"
                size="sm"
                className="gap-2 border border-white/20"
                onClick={handleLogout}
              >
                <LogOut className="h-4 w-4" />
                退出
              </Button>
            </div>
          </div>
        </header>

        <main className="mx-auto flex min-h-[calc(100vh-64px)] max-w-6xl flex-col px-4 py-10">
          {children}
        </main>
      </div>
    </div>
  );
}
