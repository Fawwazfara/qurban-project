import Link from "next/link";
import { BrandMark } from "@/components/brand-mark";
import { Card } from "@/components/ui/primitives";

export default function NotFound() {
  return (
    <div className="min-h-screen bg-canvas flex flex-col items-center justify-center px-6 py-12">
      <Card className="max-w-[440px] w-full p-8 space-y-4">
        <BrandMark href="/" />
        <h1 className="font-serif text-[28px] leading-[1.15] font-normal text-ink pt-2">
          Halaman tidak ditemukan
        </h1>
        <p className="text-[14px] text-ink-secondary">
          Tautan yang Anda buka mungkin sudah dipindahkan atau tidak tersedia
        </p>
        <Link
          href="/"
          className="inline-flex h-9 items-center rounded-control bg-ink px-4 text-[13px] font-medium text-card hover:bg-[#332d25]"
        >
          Kembali ke beranda
        </Link>
      </Card>
    </div>
  );
}

