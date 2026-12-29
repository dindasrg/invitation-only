"use client";

import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { EmptyState } from "@/components/ui/empty-state";
import { TextAreaField, TextField } from "@/components/ui/field";
import { copy } from "@/lib/copy/id";
import { formatLongDate, formatTimeRange, utcToZoned, zoneLabels } from "@/lib/datetime";
import { MAX_EVENTS, maxLength } from "@/lib/validation/limits";
import type { ActionResult, EventView } from "@/templates/types";
import { removeEvent, reorderEvent, saveEvent } from "./actions";
import { SaveBar } from "./save-bar";
import { useSave } from "./use-save";

export function EventEditor({ events, published }: { events: EventView[]; published: boolean }) {
  // The ID being edited, "new", or nothing open.
  const [open, setOpen] = useState<string | null>(null);
  const [removing, setRemoving] = useState<EventView | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function run(action: () => Promise<ActionResult>) {
    setError(null);
    startTransition(async () => {
      try {
        const result = await action();
        if (!result.ok) setError(result.message);
      } catch {
        setError(copy.wedding.saveFailed);
      }
      setRemoving(null);
    });
  }

  return (
    <div>
      {published && <p className="mb-4 text-sm text-muted">{copy.events.noNotice}</p>}
      {error && (
        <p role="alert" className="mb-4 font-medium text-danger">
          {error}
        </p>
      )}

      {events.length === 0 && open !== "new" && (
        <EmptyState title={copy.events.emptyTitle} description={copy.events.emptyBody} />
      )}

      {events.length > 0 && (
        <ol className="border-t border-line">
          {events.map((event, index) => (
            <li key={event.id} className="border-b border-line py-5">
              {open === event.id ? (
                <EventForm event={event} published={published} onClose={() => setOpen(null)} />
              ) : (
                <>
                  <h2 className="text-xl font-semibold break-words">{event.name}</h2>
                  <p className="mt-1">
                    {formatLongDate(event.startsAt, event.timezone)},{" "}
                    {formatTimeRange(event.startsAt, event.endsAt, event.timezone)}
                  </p>
                  <p className="text-muted break-words">
                    {event.venueName}, {event.address}
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <Button variant="secondary" disabled={open !== null} onClick={() => setOpen(event.id)}>
                      {copy.events.edit}
                    </Button>
                    {events.length > 1 && (
                      <>
                        <Button
                          variant="quiet"
                          disabled={pending || index === 0}
                          aria-label={`${copy.events.up} ${event.name}`}
                          onClick={() => run(() => reorderEvent(event.id, "up"))}
                        >
                          {copy.events.up}
                        </Button>
                        <Button
                          variant="quiet"
                          disabled={pending || index === events.length - 1}
                          aria-label={`${copy.events.down} ${event.name}`}
                          onClick={() => run(() => reorderEvent(event.id, "down"))}
                        >
                          {copy.events.down}
                        </Button>
                      </>
                    )}
                    <Button
                      variant="quiet"
                      className="text-danger!"
                      disabled={pending || open !== null}
                      aria-label={`${copy.events.remove} ${event.name}`}
                      onClick={() => setRemoving(event)}
                    >
                      {copy.events.remove}
                    </Button>
                  </div>
                </>
              )}
            </li>
          ))}
        </ol>
      )}

      {open === "new" ? (
        <div className="mt-8">
          <h2 className="mb-4 text-xl font-semibold">{copy.events.newTitle}</h2>
          <EventForm published={published} onClose={() => setOpen(null)} previous={events.at(-1)} />
        </div>
      ) : events.length < MAX_EVENTS ? (
        <Button className="mt-6" disabled={open !== null} onClick={() => setOpen("new")}>
          {copy.events.add}
        </Button>
      ) : (
        <p className="mt-6 text-muted">{copy.events.limit(MAX_EVENTS)}</p>
      )}

      <Dialog
        open={removing !== null}
        onClose={() => setRemoving(null)}
        title={copy.events.removeTitle(removing?.name ?? "")}
        actions={
          <>
            <Button variant="secondary" onClick={() => setRemoving(null)}>
              {copy.common.cancel}
            </Button>
            <Button
              variant="danger"
              pending={pending}
              pendingLabel={copy.events.removing}
              onClick={() => removing && run(() => removeEvent(removing.id))}
            >
              {copy.events.remove}
            </Button>
          </>
        }
      >
        <p>{copy.events.removeBody}</p>
      </Dialog>
    </div>
  );
}

type EventFormProps = {
  event?: EventView;
  /** A new event starts with the same date and zone as the last one. */
  previous?: EventView;
  published: boolean;
  onClose: () => void;
};

function EventForm({ event, previous, published, onClose }: EventFormProps) {
  const { errors, formProps, ...state } = useSave(saveEvent.bind(null, event?.id ?? null), onClose);
  const source = event ?? previous;
  const timezone = source?.timezone ?? "Asia/Jakarta";
  const start = source && utcToZoned(source.startsAt, timezone);
  const end = event?.endsAt ? utcToZoned(event.endsAt, timezone).time : "";

  const field = (name: string, value: string | null | undefined) => ({
    name,
    defaultValue: value ?? "",
    error: errors[name],
    autoComplete: "off",
  });

  return (
    <form {...formProps} className="grid gap-4">
      <TextField
        label={copy.events.name}
        maxLength={maxLength.eventName}
        required
        autoFocus
        {...field("name", event?.name)}
      />
      <TextField label={copy.events.date} type="date" required {...field("date", start?.date)} />
      <div className="grid gap-4 sm:grid-cols-2">
        <TextField
          label={copy.events.start}
          type="time"
          required
          {...field("startTime", event ? start?.time : "")}
        />
        <TextField label={copy.events.end} type="time" {...field("endTime", end)} />
      </div>
      <label className="grid gap-1.5">
        <span className="text-sm font-semibold">{copy.events.timezone}</span>
        <select
          name="timezone"
          defaultValue={timezone}
          className="min-h-11 rounded-control border border-control bg-surface px-3 text-base"
        >
          {Object.entries(zoneLabels).map(([zone, label]) => (
            <option key={zone} value={zone}>
              {label} ({zone.replace("Asia/", "")})
            </option>
          ))}
        </select>
      </label>
      <TextField
        label={copy.events.venue}
        maxLength={maxLength.venueName}
        required
        {...field("venueName", event?.venueName)}
      />
      <TextAreaField
        label={copy.events.address}
        rows={3}
        maxLength={maxLength.address}
        required
        {...field("address", event?.address)}
      />
      <TextField
        label={copy.events.maps}
        type="url"
        maxLength={maxLength.mapsUrl}
        {...field("mapsUrl", event?.mapsUrl)}
      />
      <TextAreaField label={copy.events.note} rows={2} maxLength={maxLength.note} {...field("note", event?.note)} />
      <SaveBar {...state} published={published}>
        <Button variant="secondary" onClick={onClose}>
          {copy.common.cancel}
        </Button>
      </SaveBar>
    </form>
  );
}
