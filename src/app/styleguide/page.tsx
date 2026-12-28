import type { Metadata } from "next";
import { connection } from "next/server";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { TextAreaField, TextField } from "@/components/ui/field";
import { Skeleton } from "@/components/ui/skeleton";
import { ToastProvider } from "@/components/ui/toast";
import { isDatabaseReachable } from "@/lib/data/health";
import { fixtures } from "@/templates/fixtures";
import { templates } from "@/templates/registry";
import { Demos } from "./demos";

// Internal review page for the UI primitives. Remove before launch (Phase 8).
export const metadata: Metadata = {
  title: "Styleguide",
  robots: { index: false, follow: false },
};

const swatches = [
  ["Paper", "bg-paper"],
  ["Surface", "bg-surface"],
  ["Ink", "bg-ink"],
  ["Muted", "bg-muted"],
  ["Pandan", "bg-pandan"],
  ["Kunyit", "bg-kunyit"],
  ["Line", "bg-line"],
  ["Danger", "bg-danger"],
];

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="border-t border-line py-10">
      <h2 className="mb-5 text-title font-semibold">{title}</h2>
      {children}
    </section>
  );
}

export default async function Styleguide() {
  await connection(); // read D1 per request, not at build time
  const databaseOk = await isDatabaseReachable();

  return (
    <ToastProvider>
      <main className="mx-auto max-w-3xl px-5 py-12">
        <h1 className="text-headline font-bold">Styleguide</h1>
        <p className="mt-2 text-muted">
          D1: <strong className="text-ink">{databaseOk ? "terhubung" : "gagal"}</strong>
        </p>

        <Section title="Templat">
          <ul className="flex flex-wrap gap-x-5 gap-y-2">
            {Object.keys(templates).flatMap((id) =>
              Object.keys(fixtures).map((fixture) => (
                <li key={`${id}-${fixture}`}>
                  <a className="text-pandan underline" href={`/styleguide/templates/${id}/${fixture}`}>
                    {id} · {fixture}
                  </a>
                </li>
              )),
            )}
          </ul>
        </Section>

        <Section title="Warna">
          <ul className="grid grid-cols-4 gap-3 text-sm">
            {swatches.map(([name, className]) => (
              <li key={name}>
                <div className={`aspect-square border border-line ${className}`} />
                <span className="mt-1 block">{name}</span>
              </li>
            ))}
          </ul>
        </Section>

        <Section title="Huruf">
          <p className="font-display text-display font-bold">Sinta & Bagas</p>
          <p className="font-display text-headline">Akad nikah</p>
          <p className="font-display text-title">Sabtu, 12 Juni</p>
          <p className="text-xl">Instrument Sans 20</p>
          <p>Teks isi 16, dipakai untuk paragraf dan isian formulir.</p>
          <p className="text-sm text-muted">Keterangan 14</p>
        </Section>

        <Section title="Tombol">
          <div className="flex flex-wrap items-center gap-3">
            <Button>Simpan</Button>
            <Button variant="secondary">Pratinjau</Button>
            <Button variant="quiet">Salin tautan</Button>
            <Button variant="danger">Hapus</Button>
            <Button disabled>Nonaktif</Button>
            <Button pending pendingLabel="Menyimpan…">
              Simpan
            </Button>
          </div>
        </Section>

        <Section title="Isian">
          <div className="grid gap-5">
            <TextField label="Nama panggilan" hint="Tampil di sampul undangan." />
            <TextField label="Alamat" error="Tambahkan alamat resepsi." />
            <TextField label="Nonaktif" defaultValue="Gedung Serbaguna" disabled />
            <TextAreaField label="Kata pembuka" placeholder="Tulis sambutan Anda" />
          </div>
        </Section>

        <Section title="Dialog dan notifikasi">
          <Demos />
        </Section>

        <Section title="Memuat dan kosong">
          <div className="mb-8 grid gap-2">
            <Skeleton className="h-6 w-1/2" />
            <Skeleton className="h-4 w-3/4" />
          </div>
          <EmptyState
            title="Belum ada tamu"
            description="Tambahkan nama tamu untuk membuat tautan undangan pribadi."
            action={<Button>Tambah tamu</Button>}
          />
        </Section>
      </main>
    </ToastProvider>
  );
}
