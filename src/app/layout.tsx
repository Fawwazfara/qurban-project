import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "QurbanTrack — Pencatatan & Transparansi Qurban Yayasan Al-Amanah",
  description:
    "Sistem pendaftaran peserta qurban, patungan tujuh bagian sapi, pembayaran QRIS, pencatatan penyembelihan, dan pelaporan distribusi daging per wilayah RT/RW.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id">
      <body className="min-h-screen bg-canvas text-ink font-sans antialiased">
        {children}
      </body>
    </html>
  );
}

