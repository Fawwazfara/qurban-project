"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Home, LogOut } from "lucide-react";
import { Button, Card, Input } from "./ui/primitives";
import type { PublicProfile } from "@/lib/types";

export function ProfileClient({ user }: { user: PublicProfile }) {
  const router = useRouter();
  const [fullName, setFullName] = useState(user.fullName);
  const [phone, setPhone] = useState(user.phone);
  const [address, setAddress] = useState(user.address);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setMessage("");
    setError("");
    try {
      const res = await fetch("/api/auth/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ fullName, phone, address }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Gagal menyimpan profil");
      } else {
        setMessage("Profil berhasil diperbarui");
        router.refresh();
      }
    } catch {
      setError("Koneksi bermasalah");
    } finally {
      setSaving(false);
    }
  }

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }

  return (
    <div className="max-w-[560px] space-y-6">
      <Card className="p-6 space-y-5">
        <form onSubmit={handleSave} className="space-y-4">
          <div className="space-y-1.5">
            <label className="block text-[13px] font-medium text-ink">Email</label>
            <Input value={user.email} disabled className="bg-raised text-ink-muted" />
          </div>

          <div className="space-y-1.5">
            <label className="block text-[13px] font-medium text-ink">Nama lengkap</label>
            <Input required value={fullName} onChange={(e) => setFullName(e.target.value)} />
          </div>

          <div className="space-y-1.5">
            <label className="block text-[13px] font-medium text-ink">Nomor telepon</label>
            <Input value={phone} onChange={(e) => setPhone(e.target.value)} />
          </div>

          <div className="space-y-1.5">
            <label className="block text-[13px] font-medium text-ink">Alamat</label>
            <Input value={address} onChange={(e) => setAddress(e.target.value)} />
          </div>

          {error && <p className="text-[13px] text-status-negative">{error}</p>}
          {message && <p className="text-[13px] text-status-positive">{message}</p>}

          <Button type="submit" variant="primary" disabled={saving}>
            {saving ? "Menyimpan" : "Simpan perubahan"}
          </Button>
        </form>
      </Card>

      {/* Session actions clearly accessible on mobile bottom-bar roles */}
      <Card className="p-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-[14px] font-medium text-ink">Sesi akun</p>
          <p className="text-[12px] text-ink-muted">Kembali ke beranda publik atau keluar dari akun</p>
        </div>
        <div className="flex items-center gap-2">
          <Link
            href="/"
            className="inline-flex h-9 items-center gap-1.5 rounded-control border border-hairline-strong bg-raised px-3.5 text-[13px] font-medium text-ink hover:bg-[#e7dfd2]"
          >
            <Home className="h-4 w-4 text-ink-muted" strokeWidth={1.5} />
            Beranda
          </Link>
          <Button type="button" variant="danger" onClick={handleLogout}>
            <LogOut className="h-4 w-4" strokeWidth={1.5} />
            Keluar
          </Button>
        </div>
      </Card>
    </div>
  );
}
