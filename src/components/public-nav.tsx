"use client";

import { useState } from "react";
import Link from "next/link";
import { Menu, X } from "lucide-react";
import { BrandMark } from "./brand-mark";
import { Button } from "./ui/primitives";

const NAV_LINKS = [
  { href: "/#katalog", label: "Katalog hewan" },
  { href: "/#sejarah", label: "Sejarah qurban" },
  { href: "/transparansi", label: "Transparansi" },
  { href: "/tracking", label: "Lacak hewan" },
  { href: "/#faq", label: "FAQ" },
];

export function PublicNav({ isLoggedIn }: { isLoggedIn?: boolean }) {
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-hairline bg-canvas/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-[1280px] items-center justify-between px-6 md:px-8">
        <BrandMark href="/" />

        <nav className="hidden md:flex items-center gap-6" aria-label="Navigasi utama">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="text-[14px] text-ink-secondary hover:text-ink transition-colors duration-150 ease-unslop"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="hidden md:flex items-center gap-4">
          {isLoggedIn ? (
            <Link href="/dashboard">
              <Button variant="primary" size="sm">
                Buka dashboard
              </Button>
            </Link>
          ) : (
            <>
              <Link
                href="/login"
                className="text-[14px] text-ink-secondary hover:text-ink transition-colors duration-150 ease-unslop px-2 py-1"
              >
                Masuk
              </Link>
              <Link href="/register">
                <Button variant="primary" size="sm">
                  Daftar peserta
                </Button>
              </Link>
            </>
          )}
        </div>

        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-label={open ? "Tutup menu" : "Buka menu"}
          className="inline-flex h-9 w-9 items-center justify-center rounded-control border border-hairline bg-card text-ink md:hidden"
        >
          {open ? <X className="h-4 w-4" strokeWidth={1.5} /> : <Menu className="h-4 w-4" strokeWidth={1.5} />}
        </button>
      </div>

      {open && (
        <div className="border-t border-hairline bg-card px-6 py-4 md:hidden">
          <div className="flex flex-col gap-3">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setOpen(false)}
                className="py-1.5 text-[15px] text-ink-secondary hover:text-ink"
              >
                {link.label}
              </Link>
            ))}
            <div className="mt-2 flex items-center gap-3 border-t border-hairline pt-4">
              {isLoggedIn ? (
                <Link href="/dashboard" className="w-full" onClick={() => setOpen(false)}>
                  <Button variant="primary" className="w-full">
                    Buka dashboard
                  </Button>
                </Link>
              ) : (
                <>
                  <Link href="/login" className="flex-1" onClick={() => setOpen(false)}>
                    <Button variant="secondary" className="w-full">
                      Masuk
                    </Button>
                  </Link>
                  <Link href="/register" className="flex-1" onClick={() => setOpen(false)}>
                    <Button variant="primary" className="w-full">
                      Daftar peserta
                    </Button>
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}

