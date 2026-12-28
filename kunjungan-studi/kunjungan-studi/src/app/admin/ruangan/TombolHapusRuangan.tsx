"use client";

import { useActionState } from "react";
import SubmitButton from "@/components/SubmitButton";
import { aksiHapusRuangan } from "../actions";

export default function TombolHapusRuangan({ id, nama }: { id: number; nama: string }) {
  const [state, formAction] = useActionState(aksiHapusRuangan, undefined);

  return <div className="flex flex-col items-end gap-1">
    {state?.error && <p className="max-w-56 text-right text-xs text-rose-700">{state.error}</p>}
    <form action={formAction}>
      <input type="hidden" name="id" value={id} />
      <SubmitButton
        className="btn-danger btn-sm"
        loadingText="Menghapus…"
        confirm={`Hapus ruangan ${nama}? QR pengaduan fasilitasnya juga akan dihapus.`}
      >
        Hapus
      </SubmitButton>
    </form>
  </div>;
}
