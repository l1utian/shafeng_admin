"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, RefreshCcw } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { useFetch } from "@/hooks/useFetch";

type CurrentUser = {
  id: number;
  userName: string;
  phone: string;
  createTime: string;
};

type UserInfoResponse = {
  user: CurrentUser;
};

export default function Home() {
  const router = useRouter();
  const [token, setToken] = useState<string | null>(null);
  const [user, setUser] = useState<CurrentUser | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [initializing, setInitializing] = useState(true);

  useEffect(() => {
    let active = true;
    const readToken = async () => {
      const Storages = (await import("js-storage")).default;
      const stored = Storages.localStorage.get("authToken");
      if (!stored || typeof stored !== "string") {
        if (active) {
          setInitializing(false);
        }
        router.replace("/login");
        return;
      }
      if (active) {
        setToken(stored);
        setInitializing(false);
      }
    };
    readToken();
    return () => {
      active = false;
    };
  }, [router]);

  const { data, error: fetchError, loading, status, abort } =
    useFetch<UserInfoResponse>(
      token ? "/api/user-info" : null,
      token
        ? {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        : undefined,
      {
        deps: [token],
      }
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

  useEffect(() => {
    setError(fetchError);
  }, [fetchError]);

  useEffect(() => {
    if (data?.user) {
      setUser({
        ...data.user,
        createTime: new Date(data.user.createTime).toLocaleString("zh-CN"),
      });
    } else {
      setUser(null);
    }
  }, [data]);

  const isLoading = initializing || loading;

  const handleLogout = async () => {
    abort();
    const Storages = (await import("js-storage")).default;
    Storages.localStorage.remove("authToken");
    router.replace("/login");
  };

  return (
    <div className="space-y-6 text-slate-50">
      <div className="overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br from-emerald-500/20 via-slate-900 to-slate-950 p-8 shadow-2xl">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="space-y-3">
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-emerald-100">
              系统管理后台
            </p>
            <h1 className="text-4xl font-bold leading-tight text-white">
              欢迎回来，管理你的产品与联系人
            </h1>
            <p className="max-w-2xl text-base text-slate-200/80">
              登录后自动携带 token 访问数据接口。可在左侧菜单或下方快捷入口进入产品管理、联系人管理页面。
            </p>
            <div className="flex flex-wrap gap-3">
              <Button asChild className="gap-2">
                <Link href="/products">
                  产品管理
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
              <Button asChild variant="secondary" className="gap-2 border border-white/15">
                <Link href="/contacts">
                  联系人管理
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
            </div>
          </div>
          <div className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-emerald-50 shadow-inner backdrop-blur">
            <div className="flex items-center gap-2 font-semibold">
              <span className="h-2 w-2 rounded-full bg-emerald-400" />
              token 已加载，接口可用
            </div>
            <p className="mt-2 text-xs text-slate-200/80">
              首页通过 /api/user-info 获取当前用户，401 将自动跳转登录。
            </p>
          </div>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="border-white/10 bg-white/5">
          <CardHeader>
            <CardTitle className="text-white">当前用户</CardTitle>
            <CardDescription>来自 /api/user-info</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {isLoading ? (
              <p className="text-sm text-slate-200/70">加载中，请稍候...</p>
            ) : error ? (
              <Alert variant="destructive">
                <AlertTitle>获取失败</AlertTitle>
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            ) : user ? (
              <div className="space-y-3 text-slate-100">
                <div>
                  <p className="text-xs text-slate-400">用户名</p>
                  <p className="text-lg font-semibold">{user.userName}</p>
                </div>
                <div>
                  <p className="text-xs text-slate-400">手机号</p>
                  <p className="text-lg font-semibold">{user.phone}</p>
                </div>
                <div>
                  <p className="text-xs text-slate-400">创建时间</p>
                  <p className="text-lg font-semibold">{user.createTime}</p>
                </div>
              </div>
            ) : (
              <p className="text-sm text-slate-200/70">未获取到用户信息。</p>
            )}
          </CardContent>
        </Card>

        <Card className="border-white/10 bg-white/5">
          <CardHeader>
            <CardTitle className="text-white">快捷入口</CardTitle>
            <CardDescription>常用模块一键跳转</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex items-center justify-between rounded-xl border border-white/10 bg-white/5 px-4 py-3">
              <div>
                <p className="text-sm font-semibold text-white">产品管理</p>
                <p className="text-xs text-slate-300">维护产品列表与上架状态</p>
              </div>
              <Button asChild size="sm" variant="secondary" className="gap-1 border border-white/15">
                <Link href="/products">
                  进入
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
            </div>
            <div className="flex items-center justify-between rounded-xl border border-white/10 bg-white/5 px-4 py-3">
              <div>
                <p className="text-sm font-semibold text-white">联系人管理</p>
                <p className="text-xs text-slate-300">维护客户联系人与分组</p>
              </div>
              <Button asChild size="sm" variant="secondary" className="gap-1 border border-white/15">
                <Link href="/contacts">
                  进入
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card className="border-white/10 bg-white/5">
          <CardHeader>
            <CardTitle className="text-white">安全 / 会话</CardTitle>
            <CardDescription>token 存储与退出登录</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <p className="text-sm text-slate-200/80">
              token 保存在 localStorage，401 会自动清理并跳转登录页。可随时主动退出。
            </p>
            <Button
              variant="secondary"
              className="gap-2 border border-white/20"
              onClick={handleLogout}
            >
              <RefreshCcw className="h-4 w-4" />
              清除 token 并重新登录
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
