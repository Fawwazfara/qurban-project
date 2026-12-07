"use client";

import { useState } from "react";
import Link from "next/link";
import { BrandMark } from "@/components/brand-mark";
import { Button, Card, Input } from "@/components/ui/primitives";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [demoToken, setDemoToken] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setMessage("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Permintaan gagal");
      } else {
        setMessage(data.message);
        if (data.demoResetToken) setDemoToken(data.demoResetToken);
      }
    } catch {
      setError("Koneksi bermasalah");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-canvas flex flex-col justify-center px-6 py-12">
      <div className="mx-auto w-full max-w-[420px] space-y-6">
        <BrandMark href="/" />
        <Card className="p-6 md:p-8 space-y-5">
          <div>
            <h1 className="font-serif text-[26px] leading-[1.15] font-normal text-ink">
              Lupa kata sandi
            </h1>
            <p className="mt-1.5 text-[14px] text-ink-secondary">
              Masukkan email terdaftar untuk membuat token pengaturan ulang kata sandi
            </p>
          </div>

          {error && (
            <div className="rounded-control border border-status-negative/25 bg-status-negativeBg px-3.5 py-2.5 text-[13px] text-status-negative">
              {error}
            </div>
          )}

          {message && (
            <div className="rounded-control border border-status-positive/25 bg-status-positiveBg px-3.5 py-2.5 text-[13px] text-status-positive space-y-2">
              <p>{message}</p>
              {demoToken && (
                <Link
                  href={`/reset-password?token=${demoToken}`}
                  className="inline-block font-medium underline"
                >
                  Lanjut atur ulang kata sandi
                </Link>
              )}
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
            <Button type="submit" variant="primary" className="w-full" disabled={loading}>
              {loading ? "Memproses" : "Kirim tautan atur ulang"}
            </Button>
          </form>

          <Link href="/login" className="block text-center text-[13px] text-ink-secondary hover:text-ink">
            Kembali ke halaman masuk
          </Link>
        </Card>
      </div>
    </div>
  );
}

