"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

const FAQ_ITEMS = [
  {
    q: "Bagaimana pembagian slot patungan sapi dilakukan",
    a: "Setiap satu ekor sapi memiliki kapasitas maksimal tujuh peserta sesuai ketentuan qurban. Saat peserta memilih nomor slot pada sapi tertentu, sistem mengunci slot tersebut melalui transaksi atomik agar tidak terjadi pemesanan ganda.",
  },
  {
    q: "Metode pembayaran apa yang tersedia untuk peserta",
    a: "Pembayaran diproses melalui Midtrans Snap dengan metode QRIS. Setelah pembayaran terverifikasi oleh notifikasi webhook Midtrans, status pendaftaran otomatis diperbarui menjadi terdaftar.",
  },
  {
    q: "Bagaimana peserta memantau hewan yang diikuti",
    a: "Setiap hewan memiliki kode pelacakan unik seperti QBR-2027-0001. Peserta dapat melihat tujuh tahapan pelaksanaan melalui dashboard pribadi maupun halaman pelacakan publik.",
  },
  {
    q: "Apakah data pribadi penerima daging ditampilkan di laporan publik",
    a: "Tidak. Laporan transparansi publik hanya menampilkan rekap jumlah rumah tangga dan jumlah paket yang disalurkan per wilayah RT/RW guna menjaga privasi penerima.",
  },
  {
    q: "Siapa yang mencatat penyembelihan dan distribusi ke rumah warga",
    a: "Seluruh pencatatan lapangan dilakukan oleh panitia qurban yang akunnya dibuat dan diawasi oleh administrator yayasan.",
  },
];

export function FaqList() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <div className="divide-y divide-hairline rounded-card border border-hairline bg-card">
      {FAQ_ITEMS.map((item, idx) => {
        const isOpen = openIndex === idx;
        return (
          <div key={item.q}>
            <button
              type="button"
              onClick={() => setOpenIndex(isOpen ? null : idx)}
              aria-expanded={isOpen}
              className="flex w-full items-center justify-between gap-4 px-6 py-4 text-left hover:bg-canvas/60 transition-colors duration-150 ease-unslop"
            >
              <span className="text-[15px] font-medium text-ink">{item.q}</span>
              <ChevronDown
                className={cn(
                  "h-4 w-4 shrink-0 text-ink-muted transition-transform duration-200 ease-unslop",
                  isOpen && "rotate-180"
                )}
                strokeWidth={1.5}
              />
            </button>
            {isOpen && (
              <div className="px-6 pb-5 text-[14px] leading-[1.6] text-ink-secondary">
                {item.a}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

