"use client";

import { useMemo, useState } from "react";
import {
  ArrowRight,
  Edit2,
  Package,
  Plus,
  Sparkles,
  Trash2,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

type Product = {
  id: string;
  name: string;
  owner: string;
  status: string;
  updatedAt: string;
  note: string;
};

const statusOptions = ["已上架", "审批中", "维护中"];

const statusColor: Record<string, string> = {
  已上架: "bg-emerald-500/20 text-emerald-200 border-emerald-400/40",
  审批中: "bg-amber-500/20 text-amber-100 border-amber-400/40",
  维护中: "bg-blue-500/15 text-blue-100 border-blue-400/40",
};

const initialProducts: Product[] = [
  {
    id: "p-1",
    name: "企业官网",
    owner: "张三",
    status: "已上架",
    updatedAt: "2024-12-01 10:00",
    note: "主要流量入口，稳定运行 99.9%",
  },
  {
    id: "p-2",
    name: "移动商城",
    owner: "李四",
    status: "审批中",
    updatedAt: "2024-11-26 09:40",
    note: "等待市场部确认新版素材",
  },
  {
    id: "p-3",
    name: "客服工单系统",
    owner: "王五",
    status: "维护中",
    updatedAt: "2024-11-18 15:20",
    note: "本周计划升级数据库与缓存策略",
  },
];

const nowString = () => new Date().toLocaleString("zh-CN");

export default function ProductsPage() {
  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [createOpen, setCreateOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);

  const [createForm, setCreateForm] = useState<Omit<Product, "id" | "updatedAt">>({
    name: "",
    owner: "",
    status: "已上架",
    note: "",
  });
  const [editForm, setEditForm] = useState<Omit<Product, "id" | "updatedAt">>({
    name: "",
    owner: "",
    status: "已上架",
    note: "",
  });

  const totalByStatus = useMemo(() => {
    const map = new Map<string, number>();
    products.forEach((p) => {
      map.set(p.status, (map.get(p.status) ?? 0) + 1);
    });
    return map;
  }, [products]);

  const handleCreate = () => {
    const name = createForm.name.trim();
    const owner = createForm.owner.trim();
    if (!name || !owner) return;
    setProducts((prev) => [
      {
        id: crypto.randomUUID(),
        name,
        owner,
        status: createForm.status,
        note: createForm.note.trim(),
        updatedAt: nowString(),
      },
      ...prev,
    ]);
    setCreateForm({ name: "", owner: "", status: "已上架", note: "" });
    setCreateOpen(false);
  };

  const openEdit = (product: Product) => {
    setEditId(product.id);
    setEditForm({
      name: product.name,
      owner: product.owner,
      status: product.status,
      note: product.note,
    });
    setEditOpen(true);
  };

  const handleSave = () => {
    if (!editId) return;
    const name = editForm.name.trim();
    const owner = editForm.owner.trim();
    if (!name || !owner) return;
    setProducts((prev) =>
      prev.map((item) =>
        item.id === editId
          ? {
              ...item,
              name,
              owner,
              status: editForm.status,
              note: editForm.note.trim(),
              updatedAt: nowString(),
            }
          : item
      )
    );
    setEditOpen(false);
    setEditId(null);
  };

  const handleDelete = (id: string) => {
    const target = products.find((p) => p.id === id);
    if (!target) return;
    if (confirm(`确认删除「${target.name}」吗？`)) {
      setProducts((prev) => prev.filter((item) => item.id !== id));
    }
  };

  return (
    <div className="space-y-6 text-slate-50">
      <div className="overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br from-emerald-500/20 via-slate-900 to-slate-950 p-8 shadow-2xl">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="space-y-2">
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-emerald-100">
              产品管理
            </p>
            <h1 className="text-3xl font-bold text-white">列表管理 / 新建 / 编辑 / 删除</h1>
            <p className="text-slate-200/80">
              维护产品名称、负责人、状态与备注信息，列表操作统一使用弹窗编辑。
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="secondary"
              className="gap-2 border border-white/15"
              onClick={() => setCreateOpen(true)}
            >
              <Plus className="h-4 w-4" />
              新建产品
            </Button>
            <Button variant="secondary" className="gap-2 border border-white/15">
              <Sparkles className="h-4 w-4" />
              列表操作一致
            </Button>
          </div>
        </div>
      </div>

      <Card className="border-white/10 bg-white/5">
        <CardHeader className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <CardTitle className="text-white">产品列表</CardTitle>
            <CardDescription>统一样式，支持编辑 / 删除 / 统计</CardDescription>
          </div>
          <div className="flex flex-wrap gap-2 text-xs text-slate-200">
            {statusOptions.map((status) => (
              <span
                key={status}
                className={cn(
                  "inline-flex items-center gap-2 rounded-full border px-3 py-1",
                  statusColor[status] ?? "border-white/20 text-slate-200"
                )}
              >
                {status} · {totalByStatus.get(status) ?? 0}
              </span>
            ))}
          </div>
        </CardHeader>
        <CardContent className="overflow-x-auto">
          <table className="min-w-full text-sm text-slate-100">
            <thead>
              <tr className="border-b border-white/10 text-left text-xs uppercase tracking-wide text-slate-300">
                <th className="px-3 py-2">名称</th>
                <th className="px-3 py-2">负责人</th>
                <th className="px-3 py-2">状态</th>
                <th className="px-3 py-2">备注</th>
                <th className="px-3 py-2">更新时间</th>
                <th className="px-3 py-2 text-right">操作</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10">
              {products.map((product) => (
                <tr key={product.id} className="align-middle">
                  <td className="px-3 py-3">
                    <div className="flex items-center gap-2 font-semibold">
                      <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-500/15 text-emerald-200">
                        <Package className="h-4 w-4" />
                      </span>
                      {product.name}
                    </div>
                  </td>
                  <td className="px-3 py-3">{product.owner}</td>
                  <td className="px-3 py-3">
                    <span
                      className={cn(
                        "inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-semibold",
                        statusColor[product.status] ?? "border-white/20 text-slate-200"
                      )}
                    >
                      {product.status}
                    </span>
                  </td>
                  <td className="px-3 py-3 text-slate-200/80">
                    {product.note || "—"}
                  </td>
                  <td className="px-3 py-3 text-slate-300">{product.updatedAt}</td>
                  <td className="px-3 py-3">
                    <div className="flex items-center justify-end gap-2">
                      <Button
                        size="sm"
                        variant="secondary"
                        className="gap-2 border border-white/20"
                        onClick={() => openEdit(product)}
                      >
                        <Edit2 className="h-4 w-4" />
                        编辑
                      </Button>
                      <Button
                        size="sm"
                        variant="secondary"
                        className="gap-2 border border-red-300/30 text-red-100 hover:border-red-200/50"
                        onClick={() => handleDelete(product.id)}
                      >
                        <Trash2 className="h-4 w-4" />
                        删除
                      </Button>
                      <Button size="sm" variant="secondary" className="gap-2 border border-white/20">
                        详情
                        <ArrowRight className="h-4 w-4" />
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>

      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>新建产品</DialogTitle>
            <DialogDescription>填写基本信息，创建后将出现在列表顶部。</DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="create-name">产品名称</Label>
              <Input
                id="create-name"
                value={createForm.name}
                onChange={(e) => setCreateForm((v) => ({ ...v, name: e.target.value }))}
                placeholder="例如：企业官网"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="create-owner">负责人</Label>
              <Input
                id="create-owner"
                value={createForm.owner}
                onChange={(e) => setCreateForm((v) => ({ ...v, owner: e.target.value }))}
                placeholder="例如：张三"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="create-status">状态</Label>
              <select
                id="create-status"
                value={createForm.status}
                onChange={(e) => setCreateForm((v) => ({ ...v, status: e.target.value }))}
                className="h-11 w-full rounded-xl border border-white/10 bg-slate-900 px-3 text-sm text-slate-50 shadow-lg outline-none transition focus:border-emerald-400/60 focus:ring-2 focus:ring-emerald-400/30"
              >
                {statusOptions.map((item) => (
                  <option key={item} value={item} className="bg-slate-900 text-slate-100">
                    {item}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="create-note">备注</Label>
              <Input
                id="create-note"
                value={createForm.note}
                onChange={(e) => setCreateForm((v) => ({ ...v, note: e.target.value }))}
                placeholder="简述产品情况"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="secondary" className="border border-white/20" onClick={() => setCreateOpen(false)}>
              取消
            </Button>
            <Button onClick={handleCreate} className="gap-2">
              <Plus className="h-4 w-4" />
              确认创建
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={editOpen} onOpenChange={setEditOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>编辑产品</DialogTitle>
            <DialogDescription>修改信息后保存，列表实时更新。</DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="edit-name">产品名称</Label>
              <Input
                id="edit-name"
                value={editForm.name}
                onChange={(e) => setEditForm((v) => ({ ...v, name: e.target.value }))}
                placeholder="产品名称"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-owner">负责人</Label>
              <Input
                id="edit-owner"
                value={editForm.owner}
                onChange={(e) => setEditForm((v) => ({ ...v, owner: e.target.value }))}
                placeholder="负责人"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-status">状态</Label>
              <select
                id="edit-status"
                value={editForm.status}
                onChange={(e) => setEditForm((v) => ({ ...v, status: e.target.value }))}
                className="h-11 w-full rounded-xl border border-white/10 bg-slate-900 px-3 text-sm text-slate-50 shadow-lg outline-none transition focus:border-emerald-400/60 focus:ring-2 focus:ring-emerald-400/30"
              >
                {statusOptions.map((item) => (
                  <option key={item} value={item} className="bg-slate-900 text-slate-100">
                    {item}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="edit-note">备注</Label>
              <Input
                id="edit-note"
                value={editForm.note}
                onChange={(e) => setEditForm((v) => ({ ...v, note: e.target.value }))}
                placeholder="备注信息"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="secondary" className="border border-white/20" onClick={() => setEditOpen(false)}>
              取消
            </Button>
            <Button onClick={handleSave} className="gap-2">
              <Edit2 className="h-4 w-4" />
              保存修改
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
