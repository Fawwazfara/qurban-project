"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { BrandMark } from "@/components/brand-mark";
import { Button, Card, Input } from "@/components/ui/primitives";

const DEMO_ACCOUNTS = [
  { role: "Administrator", email: "admin@alamanah.or.id", pass: "password123" },
  { role: "Panitia qurban", email: "panitia@alamanah.or.id", pass: "password123" },
  { role: "Peserta qurban", email: "peserta@alamanah.or.id", pass: "password123" },
];

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function submitLogin(targetEmail: string, targetPassword: string) {
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: targetEmail, password: targetPassword }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Gagal masuk");
        setLoading(false);
        return;
      }
      router.push("/dashboard");
      router.refresh();
    } catch {
      setError("Koneksi bermasalah, silakan coba lagi");
      setLoading(false);
    }
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    submitLogin(email, password);
  }

  return (
    <div className="min-h-screen bg-canvas flex flex-col justify-center px-6 py-12">
      <div className="mx-auto w-full max-w-[420px] space-y-6">
        <div className="flex items-center justify-between">
          <BrandMark href="/" />
          <Link href="/" className="text-[13px] text-ink-secondary hover:text-ink">
            Beranda
          </Link>
        </div>

        <Card className="p-6 md:p-8 space-y-6">
          <div>
            <h1 className="font-serif text-[28px] leading-[1.15] font-normal text-ink">
              Masuk ke QurbanTrack
            </h1>
            <p className="mt-1.5 text-[14px] text-ink-secondary">
              Gunakan akun peserta, panitia, atau administrator yayasan
            </p>
          </div>

          {error && (
            <div className="rounded-control border border-status-negative/25 bg-status-negativeBg px-3.5 py-2.5 text-[13px] text-status-negative">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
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
              <div className="flex items-center justify-between">
                <label htmlFor="password" className="block text-[13px] font-medium text-ink">
                  Kata sandi
                </label>
                <Link
                  href="/forgot-password"
                  className="text-[12px] text-ink-secondary hover:text-terracotta"
                >
                  Lupa kata sandi
                </Link>
              </div>
              <Input
                id="password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Masukkan kata sandi"
              />
            </div>

            <Button type="submit" variant="primary" className="w-full" disabled={loading}>
              {loading ? "Memverifikasi" : "Masuk"}
            </Button>
          </form>

          <p className="text-center text-[13px] text-ink-secondary">
            Belum memiliki akun peserta?{" "}
            <Link href="/register" className="font-medium text-terracotta hover:underline">
              Daftar sekarang
            </Link>
          </p>
        </Card>

        {/* Quiet demo credentials box for quick testing */}
        <Card className="p-4 space-y-2.5 bg-card/70">
          <p className="text-[12px] font-medium text-ink-muted">Akun uji coba lingkungan pengembangan</p>
          <div className="space-y-1.5">
            {DEMO_ACCOUNTS.map((acc) => (
              <button
                key={acc.email}
                type="button"
                onClick={() => {
                  setEmail(acc.email);
                  setPassword(acc.pass);
                  submitLogin(acc.email, acc.pass);
                }}
                className="flex w-full items-center justify-between rounded-tag border border-hairline bg-canvas px-3 py-2 text-left text-[12px] hover:bg-raised transition-colors duration-150 ease-unslop"
              >
                <span className="font-medium text-ink">{acc.role}</span>
                <span className="font-mono text-ink-muted">{acc.email}</span>
              </button>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}

