"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { useToast } from "@/components/ui/toast";

export function Demos() {
  const [open, setOpen] = useState(false);
  const toast = useToast();

  return (
    <div className="flex flex-wrap gap-3">
      <Button variant="secondary" onClick={() => setOpen(true)}>
        Buka dialog
      </Button>
      <Button variant="secondary" onClick={() => toast("Tersimpan")}>
        Notifikasi berhasil
      </Button>
      <Button variant="secondary" onClick={() => toast("Gagal menyimpan. Coba lagi.", "danger")}>
        Notifikasi gagal
      </Button>

      <Dialog
        open={open}
        onClose={() => setOpen(false)}
        title="Hapus tamu?"
        actions={
          <>
            <Button variant="secondary" onClick={() => setOpen(false)}>
              Batal
            </Button>
            <Button variant="danger" onClick={() => setOpen(false)}>
              Hapus
            </Button>
          </>
        }
      >
        Tautan Budi tidak akan bisa dibuka lagi.
      </Dialog>
    </div>
  );
}
