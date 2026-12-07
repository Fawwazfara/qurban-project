"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { BrandMark } from "@/components/brand-mark";
import { Button, Card, Input } from "@/components/ui/primitives";

export default function RegisterPage() {
  const router = useRouter();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ fullName, email, phone, address, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Gagal mendaftarkan akun");
        setLoading(false);
        return;
      }
      router.push("/dashboard/daftar");
      router.refresh();
    } catch {
      setError("Koneksi bermasalah");
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-canvas flex flex-col justify-center px-6 py-12">
      <div className="mx-auto w-full max-w-[440px] space-y-6">
        <div className="flex items-center justify-between">
          <BrandMark href="/" />
          <Link href="/" className="text-[13px] text-ink-secondary hover:text-ink">
            Beranda
          </Link>
        </div>

        <Card className="p-6 md:p-8 space-y-6">
          <div>
            <h1 className="font-serif text-[28px] leading-[1.15] font-normal text-ink">
              Daftar akun peserta qurban
            </h1>
            <p className="mt-1.5 text-[14px] text-ink-secondary">
              Buat akun untuk memilih hewan atau bagian sapi dan memantau pelaksanaannya
            </p>
          </div>

          {error && (
            <div className="rounded-control border border-status-negative/25 bg-status-negativeBg px-3.5 py-2.5 text-[13px] text-status-negative">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label htmlFor="fullName" className="block text-[13px] font-medium text-ink">
                Nama lengkap
              </label>
              <Input
                id="fullName"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Nama sesuai identitas"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="email" className="block text-[13px] font-medium text-ink">
                Email
              </label>
              <Input
                id="email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="nama@email.id"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="phone" className="block text-[13px] font-medium text-ink">
                Nomor telepon
              </label>
              <Input
                id="phone"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="0812xxxxxxxx"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="address" className="block text-[13px] font-medium text-ink">
                Alamat (opsional)
              </label>
              <Input
                id="address"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Alamat domisili"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="password" className="block text-[13px] font-medium text-ink">
                Kata sandi
              </label>
              <Input
                id="password"
                type="password"
                minLength={6}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimal 6 karakter"
              />
            </div>

            <Button type="submit" variant="primary" className="w-full" disabled={loading}>
              {loading ? "Mendaftarkan" : "Buat akun peserta"}
            </Button>
          </form>

          <p className="text-center text-[13px] text-ink-secondary">
            Sudah memiliki akun?{" "}
            <Link href="/login" className="font-medium text-terracotta hover:underline">
              Masuk
            </Link>
          </p>
        </Card>
      </div>
    </div>
  );
}

