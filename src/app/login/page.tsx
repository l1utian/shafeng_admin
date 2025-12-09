"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { LogIn, ShieldCheck } from "lucide-react";

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useFetch } from "@/hooks/useFetch";

type LoginResponse = {
  token: string;
};

export default function LoginPage() {
  const router = useRouter();
  const [userName, setUserName] = useState("");
  const [password, setPassword] = useState("");
  const [formError, setFormError] = useState<string | null>(null);
  const {
    error: fetchError,
    loading,
    refetch,
  } = useFetch<LoginResponse>("/api/login", undefined, {
    immediate: false,
    throwOnError: true,
  });

  useEffect(() => {
    let active = true;
    (async () => {
      const Storages = (await import("js-storage")).default;
      const token = Storages.localStorage.get("authToken");
      if (!active) return;
      if (typeof token === "string" && token.trim()) {
        router.replace("/");
      }
    })();
    return () => {
      active = false;
    };
  }, [router]);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError(null);

    try {
      const result = await refetch({
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          userName: userName.trim(),
          password: password.trim(),
        }),
      });
      console.log(result);
      const Storages = (await import("js-storage")).default;
      if (result?.token) {
        Storages.localStorage.set("authToken", result.token);
        router.replace("/");
      } else if (!fetchError) {
        setFormError("登录失败，请检查账号或稍后重试");
      }
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "登录失败，请稍后再试";
      setFormError(message);
    }
  };

  const displayError = formError ?? fetchError;

  return (
    <div className="relative min-h-screen overflow-hidden bg-slate-950 text-slate-50">
      <div className="pointer-events-none absolute inset-0 opacity-70 [background:radial-gradient(circle_at_20%_20%,rgba(16,185,129,0.18),transparent_30%),radial-gradient(circle_at_80%_0%,rgba(59,130,246,0.2),transparent_25%),radial-gradient(circle_at_40%_80%,rgba(14,165,233,0.14),transparent_28%)]" />
      <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(90deg,rgba(255,255,255,0.04)_1px,transparent_1px),linear-gradient(0deg,rgba(255,255,255,0.04)_1px,transparent_1px)] bg-[size:48px_48px]" />

      <main className="relative mx-auto flex min-h-screen max-w-6xl items-center justify-center px-6 py-16">
        <div className="grid w-full max-w-5xl gap-10 md:grid-cols-[1.1fr,440px] lg:gap-16">
          <div className="space-y-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-2 text-xs font-semibold uppercase tracking-wide text-emerald-200 shadow-sm">
              控制台登录
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-300" />
            </div>
            <div className="space-y-4">
              <h1 className="text-4xl font-bold leading-tight text-white md:text-5xl">
                使用账户与密码
                <br />
                快速进入后台
              </h1>
            </div>
          </div>

          <Card className="relative overflow-hidden border-white/10 bg-white/5 backdrop-blur-xl">
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-white/5 via-transparent to-emerald-400/5" />
            <CardHeader className="relative space-y-3 pb-4">
              <div className="flex items-center justify-between">
                <CardTitle className="text-white">登录后台</CardTitle>
              </div>
            </CardHeader>
            <CardContent className="relative space-y-5">
              <form className="space-y-5" onSubmit={handleSubmit}>
                <div className="space-y-2">
                  <Label htmlFor="userName">用户名</Label>
                  <Input
                    id="userName"
                    name="userName"
                    required
                    autoComplete="username"
                    value={userName}
                    onChange={(e) => setUserName(e.target.value)}
                    placeholder="请输入用户名"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="password">密码</Label>
                  <Input
                    id="password"
                    name="password"
                    type="password"
                    required
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="请输入密码"
                  />
                </div>

                <Button type="submit" disabled={loading} className="w-full">
                  {loading ? "登录中..." : "进入首页"}
                </Button>
              </form>

              {displayError && (
                <Alert variant="destructive">
                  <AlertTitle>登录失败</AlertTitle>
                  <AlertDescription>{displayError}</AlertDescription>
                </Alert>
              )}
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}
