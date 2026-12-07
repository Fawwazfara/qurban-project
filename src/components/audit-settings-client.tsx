"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button, Card, Input } from "./ui/primitives";
import type { AuditLog, OrganizationSettings } from "@/lib/types";
import { formatDateTime } from "@/lib/utils";

export function AuditSettingsClient({
  logs,
  settings: initialSettings,
  isAdmin,
}: {
  logs: AuditLog[];
  settings: OrganizationSettings;
  isAdmin: boolean;
}) {
  const router = useRouter();
  const [settings, setSettings] = useState(initialSettings);
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState("");

  async function saveSettings(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setSavedMsg("");
    const res = await fetch("/api/admin/settings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        organizationName: settings.organizationName,
        organizationSubtitle: settings.organizationSubtitle,
        year: Number(settings.year),
        location: settings.location,
        contactPhone: settings.contactPhone,
        contactEmail: settings.contactEmail,
      }),
    });
    if (res.ok) {
      setSavedMsg("Konfigurasi organisasi disimpan");
      router.refresh();
    }
    setSaving(false);
  }

  return (
    <div className="space-y-8">
      {isAdmin && (
        <Card className="p-6">
          <h2 className="text-[16px] font-medium text-ink mb-4">Konfigurasi organisasi & tahun qurban</h2>
          <form onSubmit={saveSettings} className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label className="block text-[13px] font-medium text-ink">Nama organisasi</label>
              <Input
                value={settings.organizationName}
                onChange={(e) =>
                  setSettings((s) => ({ ...s, organizationName: e.target.value }))
                }
              />
            </div>
            <div className="space-y-1.5">
              <label className="block text-[13px] font-medium text-ink">Tahun pelaksanaan</label>
              <Input
                type="number"
                value={settings.year}
                onChange={(e) => setSettings((s) => ({ ...s, year: Number(e.target.value) }))}
                className="font-mono"
              />
            </div>
            <div className="space-y-1.5 sm:col-span-2">
              <label className="block text-[13px] font-medium text-ink">Keterangan penyelenggara</label>
              <Input
                value={settings.organizationSubtitle}
                onChange={(e) =>
                  setSettings((s) => ({ ...s, organizationSubtitle: e.target.value }))
                }
              />
            </div>
            <div className="space-y-1.5 sm:col-span-2">
              <label className="block text-[13px] font-medium text-ink">Alamat lokasi</label>
              <Input
                value={settings.location}
                onChange={(e) => setSettings((s) => ({ ...s, location: e.target.value }))}
              />
            </div>
            <div className="space-y-1.5">
              <label className="block text-[13px] font-medium text-ink">Telepon sekretariat</label>
              <Input
                value={settings.contactPhone}
                onChange={(e) => setSettings((s) => ({ ...s, contactPhone: e.target.value }))}
              />
            </div>
            <div className="space-y-1.5">
              <label className="block text-[13px] font-medium text-ink">Email sekretariat</label>
              <Input
                type="email"
                value={settings.contactEmail}
                onChange={(e) => setSettings((s) => ({ ...s, contactEmail: e.target.value }))}
              />
            </div>

            <div className="sm:col-span-2 flex items-center justify-between pt-2">
              <span className="text-[13px] text-status-positive">{savedMsg}</span>
              <Button type="submit" variant="primary" disabled={saving}>
                {saving ? "Menyimpan" : "Simpan konfigurasi"}
              </Button>
            </div>
          </form>
        </Card>
      )}

      <Card className="overflow-hidden">
        <div className="border-b border-hairline bg-raised px-6 py-3.5">
          <h2 className="text-[15px] font-medium text-ink">Log audit aktivitas</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-hairline bg-raised/60 text-[12px] text-ink-secondary">
                <th className="px-6 py-3 font-medium">Waktu</th>
                <th className="px-4 py-3 font-medium">Pelaku</th>
                <th className="px-4 py-3 font-medium">Aksi</th>
                <th className="px-6 py-3 font-medium">Ringkasan</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-hairline text-[13px] tabular-nums">
              {logs.map((log) => (
                <tr key={log.id} className="hover:bg-canvas/50">
                  <td className="px-6 py-3 font-mono text-[12px] text-ink-muted whitespace-nowrap">
                    {formatDateTime(log.createdAt)}
                  </td>
                  <td className="px-4 py-3">
                    <span className="font-medium text-ink">{log.actorName}</span>
                    <span className="ml-1.5 text-[12px] text-ink-muted capitalize">
                      ({log.actorRole})
                    </span>
                  </td>
                  <td className="px-4 py-3 font-mono text-[12px] text-terracotta">
                    {log.action}
                  </td>
                  <td className="px-6 py-3 text-ink-secondary">{log.summary}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}

