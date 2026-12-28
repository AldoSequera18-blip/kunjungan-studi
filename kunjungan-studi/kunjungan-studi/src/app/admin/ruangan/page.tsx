import { headers } from "next/headers";
import Link from "next/link";
import { db } from "@/lib/db";
import { wajibAdmin } from "@/lib/auth";
import type { Room, RoomQrCode } from "@/lib/types";
import KartuQr from "./[id]/KartuQr";
import FormRuangan from "./FormRuangan";
import TombolHapusRuangan from "./TombolHapusRuangan";

export const dynamic = "force-dynamic";
export const metadata = { title: "QR Pengaduan Fasilitas" };

export default async function HalamanQrPengaduanAdmin() {
  await wajibAdmin();
  const ruangan = await db.prepare(
    `SELECT * FROM rooms ORDER BY kode`
  ).all() as Room[];
  const qr = await db.prepare(
    `SELECT q.*, r.nama AS nama_ruangan, r.kode AS kode_ruangan
       FROM room_qr_codes q JOIN rooms r ON r.id = q.room_id
     WHERE q.tipe = 'PENGADUAN' AND r.status != 'TIDAK_AKTIF' ORDER BY r.kode`
  ).all() as (RoomQrCode & { nama_ruangan: string; kode_ruangan: string })[];
  const h = await headers();
  const proto = h.get("x-forwarded-proto")?.split(",")[0].trim() || "http";
  const host = h.get("x-forwarded-host")?.split(",")[0].trim() || h.get("host") || "localhost:3000";
  const baseUrl = (process.env.PUBLIC_BASE_URL || process.env.NEXT_PUBLIC_BASE_URL || `${proto}://${host}`).replace(/\/$/, "");

  return <div className="space-y-8">
    <header>
      <h1 className="text-2xl font-bold text-slate-900">Ruangan &amp; Fasilitas</h1>
      <p className="mt-1 text-sm text-slate-600">Kelola ruangan dan fasilitas, serta QR Code pengaduan untuk setiap ruangan.</p>
    </header>
    <section>
      <h2 className="section-title mb-3">QR Pengaduan Fasilitas</h2>
      {qr.length ? <div className="grid gap-5 lg:grid-cols-2">
        {qr.map((q) => <KartuQr key={q.id} qrId={q.id} tipe="PENGADUAN" token={q.token}
          namaRuangan={q.nama_ruangan} kodeRuangan={q.kode_ruangan} baseUrl={baseUrl} />)}
      </div> : <p className="hint">Belum ada QR pengaduan fasilitas.</p>}
    </section>
    <div className="grid gap-6 lg:grid-cols-2">
      <section className="card-pad">
        <h2 className="section-title mb-4">Tambah Ruangan dan Fasilitas</h2>
        <FormRuangan />
      </section>
      <section className="card">
        <div className="border-b border-slate-100 px-5 py-4">
          <h2 className="section-title">Daftar Ruangan</h2>
        </div>
        {ruangan.length ? <div className="divide-y divide-slate-100">
          {ruangan.map((r) => <div key={r.id} className="flex items-center justify-between gap-3 px-5 py-3">
            <div className="min-w-0">
              <p className="font-semibold text-slate-900">{r.nama} <span className="font-mono text-xs text-slate-500">({r.kode})</span></p>
              <p className="truncate text-xs text-slate-500">{r.fasilitas || "Belum ada fasilitas"} · {r.status}</p>
            </div>
            <div className="flex shrink-0 items-start gap-2">
              <Link href={`/admin/ruangan/${r.id}`} className="btn-secondary btn-sm">Kelola</Link>
              <TombolHapusRuangan id={r.id} nama={r.nama} />
            </div>
          </div>)}
        </div> : <p className="hint px-5 py-6">Belum ada ruangan.</p>}
      </section>
    </div>
  </div>;
}
