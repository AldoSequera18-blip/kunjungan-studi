import { headers } from "next/headers";
import { db } from "@/lib/db";
import { wajibAdmin } from "@/lib/auth";
import type { RoomQrCode } from "@/lib/types";
import KartuQr from "./[id]/KartuQr";

export const dynamic = "force-dynamic";
export const metadata = { title: "QR Pengaduan Fasilitas" };

export default async function HalamanQrPengaduanAdmin() {
  await wajibAdmin();
  const qr = await db.prepare(
    `SELECT q.*, r.nama AS nama_ruangan, r.kode AS kode_ruangan
       FROM room_qr_codes q JOIN rooms r ON r.id = q.room_id
     WHERE q.tipe = 'PENGADUAN' AND r.status != 'TIDAK_AKTIF' ORDER BY r.kode`
  ).all() as (RoomQrCode & { nama_ruangan: string; kode_ruangan: string })[];
  const h = await headers();
  const proto = h.get("x-forwarded-proto")?.split(",")[0].trim() || "http";
  const host = h.get("x-forwarded-host")?.split(",")[0].trim() || h.get("host") || "localhost:3000";
  const baseUrl = (process.env.PUBLIC_BASE_URL || process.env.NEXT_PUBLIC_BASE_URL || `${proto}://${host}`).replace(/\/$/, "");

  return <div className="space-y-6">
    <header>
      <h1 className="text-2xl font-bold text-slate-900">QR Pengaduan Fasilitas</h1>
      <p className="mt-1 text-sm text-slate-600">QR Code ini membuka formulir pengaduan dan mencatat ruangan secara otomatis.</p>
    </header>
    {qr.length ? <div className="grid gap-5 lg:grid-cols-2">
      {qr.map((q) => <KartuQr key={q.id} qrId={q.id} tipe="PENGADUAN" token={q.token}
        namaRuangan={q.nama_ruangan} kodeRuangan={q.kode_ruangan} baseUrl={baseUrl} />)}
    </div> : <p className="hint">Belum ada QR pengaduan fasilitas.</p>}
  </div>;
}
