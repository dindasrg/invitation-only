import { copy } from "@/lib/copy/id";

type Row = { rsvpStatus: "attending" | "declined" | null; pax: number | null };

function summarise(rows: Row[]) {
  const attending = rows.filter((row) => row.rsvpStatus === "attending");
  const declined = rows.filter((row) => row.rsvpStatus === "declined").length;
  return [
    [copy.responses.attending, attending.length],
    [copy.responses.people, attending.reduce((sum, row) => sum + (row.pax ?? 0), 0)],
    [copy.responses.declined, declined],
    [copy.responses.waiting, rows.length - attending.length - declined],
  ] as const;
}

export function Summary({ rows }: { rows: Row[] }) {
  return (
    <dl className="grid grid-cols-2 gap-x-6 gap-y-4 sm:grid-cols-4">
      {summarise(rows).map(([label, value]) => (
        <div key={label} className="flex flex-col-reverse justify-end">
          <dt className="text-sm text-muted">{label}</dt>
          <dd className="text-headline font-bold tabular-nums">{value}</dd>
        </div>
      ))}
    </dl>
  );
}
