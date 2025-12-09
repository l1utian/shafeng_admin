"use client";

import { useState } from "react";
import {
  Edit2,
  Mail,
  Phone,
  Plus,
  Trash2,
  UserRound,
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

type Contact = {
  id: string;
  name: string;
  role: string;
  company: string;
  phone: string;
  email: string;
  group: string;
};

const initialContacts: Contact[] = [
  {
    id: "c-1",
    name: "陈慧",
    role: "采购负责人",
    company: "星辰科技",
    phone: "138-0000-1111",
    email: "chenhui@example.com",
    group: "核心客户",
  },
  {
    id: "c-2",
    name: "赵云",
    role: "运维经理",
    company: "北极星数据",
    phone: "139-1111-2222",
    email: "zhaoyun@example.com",
    group: "重点维护",
  },
  {
    id: "c-3",
    name: "刘洋",
    role: "产品运营",
    company: "未来视界",
    phone: "137-2222-3333",
    email: "liuyang@example.com",
    group: "潜在客户",
  },
];

export default function ContactsPage() {
  const [contacts, setContacts] = useState<Contact[]>(initialContacts);
  const [createOpen, setCreateOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);

  const [createForm, setCreateForm] = useState<Omit<Contact, "id">>({
    name: "",
    role: "",
    company: "",
    phone: "",
    email: "",
    group: "",
  });
  const [editForm, setEditForm] = useState<Omit<Contact, "id">>({
    name: "",
    role: "",
    company: "",
    phone: "",
    email: "",
    group: "",
  });

  const handleCreate = () => {
    const name = createForm.name.trim();
    const role = createForm.role.trim();
    if (!name || !role) return;
    setContacts((prev) => [
      {
        id: crypto.randomUUID(),
        name,
        role,
        company: createForm.company.trim(),
        phone: createForm.phone.trim(),
        email: createForm.email.trim(),
        group: createForm.group.trim(),
      },
      ...prev,
    ]);
    setCreateForm({
      name: "",
      role: "",
      company: "",
      phone: "",
      email: "",
      group: "",
    });
    setCreateOpen(false);
  };

  const openEdit = (contact: Contact) => {
    setEditId(contact.id);
    setEditForm({
      name: contact.name,
      role: contact.role,
      company: contact.company,
      phone: contact.phone,
      email: contact.email,
      group: contact.group,
    });
    setEditOpen(true);
  };

  const handleSave = () => {
    if (!editId) return;
    const name = editForm.name.trim();
    const role = editForm.role.trim();
    if (!name || !role) return;
    setContacts((prev) =>
      prev.map((item) =>
        item.id === editId
          ? {
              id: editId,
              name,
              role,
              company: editForm.company.trim(),
              phone: editForm.phone.trim(),
              email: editForm.email.trim(),
              group: editForm.group.trim(),
            }
          : item
      )
    );
    setEditOpen(false);
    setEditId(null);
  };

  const handleDelete = (id: string) => {
    const target = contacts.find((c) => c.id === id);
    if (!target) return;
    if (confirm(`确认删除联系人「${target.name}」吗？`)) {
      setContacts((prev) => prev.filter((item) => item.id !== id));
    }
  };

  return (
    <div className="space-y-6 text-slate-50">
      <div className="overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br from-emerald-500/20 via-slate-900 to-slate-950 p-8 shadow-2xl">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="space-y-2">
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-emerald-100">
              联系人管理
            </p>
            <h1 className="text-3xl font-bold text-white">列表展示 / 新建 / 编辑 / 删除</h1>
            <p className="text-slate-200/80">
              维护联系人基本信息，所有操作统一用弹窗完成，体验与产品列表保持一致。
            </p>
          </div>
          <Button
            variant="secondary"
            className="gap-2 border border-white/15"
            onClick={() => setCreateOpen(true)}
          >
            <Plus className="h-4 w-4" />
            新建联系人
          </Button>
        </div>
      </div>

      <Card className="border-white/10 bg-white/5">
        <CardHeader className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <CardTitle className="text-white">联系人列表</CardTitle>
            <CardDescription>与产品表统一的表格样式，支持编辑 / 删除</CardDescription>
          </div>
        </CardHeader>
        <CardContent className="overflow-x-auto">
          <table className="min-w-full text-sm text-slate-100">
            <thead>
              <tr className="border-b border-white/10 text-left text-xs uppercase tracking-wide text-slate-300">
                <th className="px-3 py-2">姓名</th>
                <th className="px-3 py-2">角色</th>
                <th className="px-3 py-2">公司</th>
                <th className="px-3 py-2">电话</th>
                <th className="px-3 py-2">邮箱</th>
                <th className="px-3 py-2">分组</th>
                <th className="px-3 py-2 text-right">操作</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10">
              {contacts.map((contact) => (
                <tr key={contact.id} className="align-middle">
                  <td className="px-3 py-3">
                    <div className="flex items-center gap-2 font-semibold">
                      <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-500/15 text-emerald-200">
                        <UserRound className="h-4 w-4" />
                      </span>
                      {contact.name}
                    </div>
                  </td>
                  <td className="px-3 py-3 text-slate-200/90">{contact.role}</td>
                  <td className="px-3 py-3 text-slate-200/90">{contact.company || "—"}</td>
                  <td className="px-3 py-3">
                    <div className="flex items-center gap-2 text-slate-200">
                      <Phone className="h-4 w-4" />
                      {contact.phone || "—"}
                    </div>
                  </td>
                  <td className="px-3 py-3">
                    <div className="flex items-center gap-2 text-slate-200">
                      <Mail className="h-4 w-4" />
                      {contact.email || "—"}
                    </div>
                  </td>
                  <td className="px-3 py-3 text-slate-200/90">{contact.group || "未分组"}</td>
                  <td className="px-3 py-3">
                    <div className="flex items-center justify-end gap-2">
                      <Button
                        size="sm"
                        variant="secondary"
                        className="gap-2 border border-white/20"
                        onClick={() => openEdit(contact)}
                      >
                        <Edit2 className="h-4 w-4" />
                        编辑
                      </Button>
                      <Button
                        size="sm"
                        variant="secondary"
                        className="gap-2 border border-red-300/30 text-red-100 hover:border-red-200/50"
                        onClick={() => handleDelete(contact.id)}
                      >
                        <Trash2 className="h-4 w-4" />
                        删除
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
            <DialogTitle>新建联系人</DialogTitle>
            <DialogDescription>填写信息后创建，列表将立即更新。</DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="create-name">姓名</Label>
              <Input
                id="create-name"
                value={createForm.name}
                onChange={(e) => setCreateForm((v) => ({ ...v, name: e.target.value }))}
                placeholder="例如：陈慧"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="create-role">角色</Label>
              <Input
                id="create-role"
                value={createForm.role}
                onChange={(e) => setCreateForm((v) => ({ ...v, role: e.target.value }))}
                placeholder="例如：采购负责人"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="create-company">公司</Label>
              <Input
                id="create-company"
                value={createForm.company}
                onChange={(e) => setCreateForm((v) => ({ ...v, company: e.target.value }))}
                placeholder="例如：星辰科技"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="create-phone">电话</Label>
              <Input
                id="create-phone"
                value={createForm.phone}
                onChange={(e) => setCreateForm((v) => ({ ...v, phone: e.target.value }))}
                placeholder="例如：138-0000-1111"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="create-email">邮箱</Label>
              <Input
                id="create-email"
                value={createForm.email}
                onChange={(e) => setCreateForm((v) => ({ ...v, email: e.target.value }))}
                placeholder="例如：name@example.com"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="create-group">分组</Label>
              <Input
                id="create-group"
                value={createForm.group}
                onChange={(e) => setCreateForm((v) => ({ ...v, group: e.target.value }))}
                placeholder="例如：核心客户"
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
            <DialogTitle>编辑联系人</DialogTitle>
            <DialogDescription>修改后保存，列表会立即刷新。</DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="edit-name">姓名</Label>
              <Input
                id="edit-name"
                value={editForm.name}
                onChange={(e) => setEditForm((v) => ({ ...v, name: e.target.value }))}
                placeholder="姓名"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-role">角色</Label>
              <Input
                id="edit-role"
                value={editForm.role}
                onChange={(e) => setEditForm((v) => ({ ...v, role: e.target.value }))}
                placeholder="角色"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-company">公司</Label>
              <Input
                id="edit-company"
                value={editForm.company}
                onChange={(e) => setEditForm((v) => ({ ...v, company: e.target.value }))}
                placeholder="公司"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-phone">电话</Label>
              <Input
                id="edit-phone"
                value={editForm.phone}
                onChange={(e) => setEditForm((v) => ({ ...v, phone: e.target.value }))}
                placeholder="电话"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-email">邮箱</Label>
              <Input
                id="edit-email"
                value={editForm.email}
                onChange={(e) => setEditForm((v) => ({ ...v, email: e.target.value }))}
                placeholder="邮箱"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-group">分组</Label>
              <Input
                id="edit-group"
                value={editForm.group}
                onChange={(e) => setEditForm((v) => ({ ...v, group: e.target.value }))}
                placeholder="分组"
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
