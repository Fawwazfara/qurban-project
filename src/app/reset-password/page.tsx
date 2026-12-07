"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { BrandMark } from "@/components/brand-mark";
import { Button, Card, Input } from "@/components/ui/primitives";

function ResetPasswordForm() {
  const router = useRouter();
  const params = useSearchParams();
  const [token, setToken] = useState(params.get("token") || "");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Gagal mengatur ulang kata sandi");
        setLoading(false);
        return;
      }
      router.push("/login");
    } catch {
      setError("Koneksi bermasalah");
      setLoading(false);
    }
  }

  return (
    <Card className="p-6 md:p-8 space-y-5">
      <div>
        <h1 className="font-serif text-[26px] leading-[1.15] font-normal text-ink">
          Atur ulang kata sandi
        </h1>
        <p className="mt-1.5 text-[14px] text-ink-secondary">
          Masukkan token pemulihan dan kata sandi baru Anda
        </p>
      </div>

      {error && (
        <div className="rounded-control border border-status-negative/25 bg-status-negativeBg px-3.5 py-2.5 text-[13px] text-status-negative">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-1.5">
          <label htmlFor="token" className="block text-[13px] font-medium text-ink">
            Token pemulihan
          </label>
          <Input
            id="token"
            required
            value={token}
            onChange={(e) => setToken(e.target.value)}
            placeholder="Tempel token"
            className="font-mono"
          />
        </div>
        <div className="space-y-1.5">
          <label htmlFor="password" className="block text-[13px] font-medium text-ink">
            Kata sandi baru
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
          {loading ? "Menyimpan" : "Simpan kata sandi baru"}
        </Button>
      </form>

      <Link href="/login" className="block text-center text-[13px] text-ink-secondary hover:text-ink">
        Kembali ke halaman masuk
      </Link>
    </Card>
  );
}

export default function ResetPasswordPage() {
  return (
    <div className="min-h-screen bg-canvas flex flex-col justify-center px-6 py-12">
      <div className="mx-auto w-full max-w-[420px] space-y-6">
        <BrandMark href="/" />
        <Suspense fallback={<Card className="p-6 text-[14px] text-ink-muted">Memuat</Card>}>
          <ResetPasswordForm />
        </Suspense>
      </div>
    </div>
  );
}

