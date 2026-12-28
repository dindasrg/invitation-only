import { Button } from "@/components/ui/button";
import { copy } from "@/lib/copy/id";

type Props = {
  pending: boolean;
  saved: boolean;
  message: string | null;
  published: boolean;
  children?: React.ReactNode;
};

export function SaveBar({ pending, saved, message, published, children }: Props) {
  return (
    <div className="grid gap-2">
      {message && (
        <p role="alert" className="font-medium text-danger">
          {message}
        </p>
      )}
      <div className="flex flex-wrap items-center gap-3">
        <Button type="submit" pending={pending} pendingLabel={copy.common.saving}>
          {saved ? copy.common.saved : copy.common.save}
        </Button>
        {children}
        {published && <p className="text-sm text-muted">{copy.wedding.liveNote}</p>}
      </div>
      <p role="status" className="sr-only">
        {saved ? copy.common.saved : ""}
      </p>
    </div>
  );
}
