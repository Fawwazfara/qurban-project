"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button, Card, Input, Select, StatusPill } from "./ui/primitives";
import type { PublicProfile, Region, RoleId } from "@/lib/types";

export function PenggunaClient({
  initialUsers,
  initialRegions,
  currentAdminId,
}: {
  initialUsers: PublicProfile[];
  initialRegions: Region[];
  currentAdminId: string;
}) {
  const router = useRouter();
  const [users, setUsers] = useState(initialUsers);
  const [regions, setRegions] = useState(initialRegions);

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("password123");
  const [roleId, setRoleId] = useState<RoleId>("panitia");
  const [userError, setUserError] = useState("");

  const [rw, setRw] = useState("RW 03");
  const [rt, setRt] = useState("RT 01");
  const [coordinatorName, setCoordinatorName] = useState("");
  const [regionError, setRegionError] = useState("");

  async function createUser(e: React.FormEvent) {
    e.preventDefault();
    setUserError("");
    const res = await fetch("/api/admin/users", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ fullName, email, phone, password, roleId }),
    });
    const data = await res.json();
    if (!res.ok) {
      setUserError(data.error || "Gagal membuat akun");
      return;
    }
    setUsers((prev) => [...prev, data.user]);
    setFullName("");
    setEmail("");
    setPhone("");
    router.refresh();
  }

  async function toggleActive(u: PublicProfile) {
    const res = await fetch("/api/admin/users", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: u.id, isActive: !u.isActive }),
    });
    const data = await res.json();
    if (res.ok) {
      setUsers((prev) => prev.map((item) => (item.id === u.id ? data.user : item)));
    }
  }

  async function createRegion(e: React.FormEvent) {
    e.preventDefault();
    setRegionError("");
    const res = await fetch("/api/admin/regions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ rw, rt, coordinatorName }),
    });
    const data = await res.json();
    if (!res.ok) {
      setRegionError(data.error || "Gagal menambahkan wilayah");
      return;
    }
    setRegions((prev) => [...prev, data.region]);
    setCoordinatorName("");
    router.refresh();
  }

  return (
    <div className="space-y-8">
      <div className="grid gap-6 lg:grid-cols-12 items-start">
        <Card className="lg:col-span-5 p-6">
          <h2 className="text-[16px] font-medium text-ink mb-4">Buat akun panitia / pengguna</h2>
          <form onSubmit={createUser} className="space-y-3.5">
            <div className="space-y-1">
              <label className="block text-[13px] font-medium text-ink">Nama lengkap</label>
              <Input required value={fullName} onChange={(e) => setFullName(e.target.value)} />
            </div>
            <div className="space-y-1">
              <label className="block text-[13px] font-medium text-ink">Email</label>
              <Input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="block text-[13px] font-medium text-ink">Peran</label>
                <Select value={roleId} onChange={(e) => setRoleId(e.target.value as RoleId)}>
                  <option value="panitia">Panitia</option>
                  <option value="peserta">Peserta</option>
                  <option value="admin">Administrator</option>
                </Select>
              </div>
              <div className="space-y-1">
                <label className="block text-[13px] font-medium text-ink">Kata sandi awal</label>
                <Input required minLength={6} value={password} onChange={(e) => setPassword(e.target.value)} />
              </div>
            </div>
            <div className="space-y-1">
              <label className="block text-[13px] font-medium text-ink">Telepon</label>
              <Input value={phone} onChange={(e) => setPhone(e.target.value)} />
            </div>
            {userError && <p className="text-[13px] text-status-negative">{userError}</p>}
            <Button type="submit" variant="primary" className="w-full">
              Simpan akun baru
            </Button>
          </form>
        </Card>

        <Card className="lg:col-span-7 overflow-hidden">
          <div className="border-b border-hairline bg-raised px-6 py-3.5">
            <h2 className="text-[15px] font-medium text-ink">Daftar pengguna sistem</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-hairline bg-raised/60 text-[12px] text-ink-secondary">
                  <th className="px-6 py-3 font-medium">Nama & email</th>
                  <th className="px-4 py-3 font-medium">Peran</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="px-6 py-3 font-medium text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-hairline text-[13px]">
                {users.map((u) => (
                  <tr key={u.id}>
                    <td className="px-6 py-3">
                      <p className="font-medium text-ink">{u.fullName}</p>
                      <p className="text-[12px] text-ink-muted">{u.email}</p>
                    </td>
                    <td className="px-4 py-3 capitalize text-ink-secondary">{u.roleId}</td>
                    <td className="px-4 py-3">
                      <StatusPill
                        label={u.isActive ? "Aktif" : "Nonaktif"}
                        tone={u.isActive ? "positive" : "negative"}
                      />
                    </td>
                    <td className="px-6 py-3 text-right">
                      {u.id !== currentAdminId && (
                        <button
                          type="button"
                          onClick={() => toggleActive(u)}
                          className="text-[12px] text-terracotta hover:underline"
                        >
                          {u.isActive ? "Nonaktifkan" : "Aktifkan"}
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </div>

      {/* Wilayah RT/RW section */}
      <div className="grid gap-6 lg:grid-cols-12 items-start">
        <Card className="lg:col-span-5 p-6">
          <h2 className="text-[16px] font-medium text-ink mb-4">Tambah wilayah RT/RW</h2>
          <form onSubmit={createRegion} className="space-y-3.5">
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="block text-[13px] font-medium text-ink">RW</label>
                <Input required value={rw} onChange={(e) => setRw(e.target.value)} />
              </div>
              <div className="space-y-1">
                <label className="block text-[13px] font-medium text-ink">RT</label>
                <Input required value={rt} onChange={(e) => setRt(e.target.value)} />
              </div>
            </div>
            <div className="space-y-1">
              <label className="block text-[13px] font-medium text-ink">Koordinator wilayah</label>
              <Input
                value={coordinatorName}
                onChange={(e) => setCoordinatorName(e.target.value)}
                placeholder="Nama ketua RT / koordinator"
              />
            </div>
            {regionError && <p className="text-[13px] text-status-negative">{regionError}</p>}
            <Button type="submit" variant="secondary" className="w-full">
              Tambah wilayah
            </Button>
          </form>
        </Card>

        <Card className="lg:col-span-7 overflow-hidden">
          <div className="border-b border-hairline bg-raised px-6 py-3.5">
            <h2 className="text-[15px] font-medium text-ink">Wilayah distribusi terdaftar</h2>
          </div>
          <div className="divide-y divide-hairline">
            {regions.map((rg) => (
              <div key={rg.id} className="flex items-center justify-between px-6 py-3 text-[13px]">
                <div>
                  <span className="font-mono font-medium text-ink">
                    {rg.rw} / {rg.rt}
                  </span>
                  {rg.notes && <span className="ml-3 text-ink-muted">{rg.notes}</span>}
                </div>
                <span className="text-ink-secondary">{rg.coordinatorName || "-"}</span>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}

