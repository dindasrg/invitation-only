import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { EmptyState } from "@/components/ui/empty-state";
import { ResponseList } from "@/features/responses/response-list";
import { Summary } from "@/features/responses/summary";
import { copy } from "@/lib/copy/id";
import { listResponses } from "@/lib/data/couple/responses";
import { getWedding } from "@/lib/data/couple/wedding";

export const metadata: Metadata = { title: copy.responses.title, robots: { index: false } };

export default async function Responses() {
  if (!(await getWedding())) redirect("/dashboard");
  const rows = await listResponses();
  // Newest guests first, as on the guest list.
  const answered = rows.filter((row) => row.rsvpStatus !== null || row.wish !== null).reverse();

  return (
    <div className="max-w-xl">
      <h1 className="text-headline font-bold">{copy.responses.title}</h1>
      <p className="mt-3 mb-8 text-muted">{copy.responses.intro}</p>
      <Summary rows={rows} />
      <div className="mt-10">
        {answered.length === 0 ? (
          <EmptyState title={copy.responses.emptyTitle} description={copy.responses.emptyBody} />
        ) : (
          <ResponseList responses={answered} />
        )}
      </div>
    </div>
  );
}
