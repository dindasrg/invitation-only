"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useRef, useState, useTransition } from "react";
import { Button, buttonClass } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { useUnsavedWarning } from "@/features/wedding/use-save";
import { copy } from "@/lib/copy/id";
import { MAX_GALLERY_PHOTOS, type PhotoRole } from "@/lib/validation/limits";
import type { ActionResult, PhotoView } from "@/templates/types";
import { removePhoto, reorderPhoto } from "./actions";
import { resize, send, UploadError } from "./upload";

type Upload = {
  key: number;
  role: PhotoRole;
  file: File;
  status: string;
  error?: { message: string; retry: boolean };
};

type Props = {
  cover: PhotoView | null;
  bride: PhotoView | null;
  groom: PhotoView | null;
  gallery: PhotoView[];
  published: boolean;
};

export function PhotoManager({ cover, bride, groom, gallery, published }: Props) {
  const router = useRouter();
  const [uploads, setUploads] = useState<Upload[]>([]);
  const [notice, setNotice] = useState<string | null>(null);
  const [removing, setRemoving] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const nextKey = useRef(0);
  // One file at a time: kinder to phone memory and slow connections.
  const queue = useRef(Promise.resolve());

  const active = uploads.filter((upload) => !upload.error);
  useUnsavedWarning(active.length > 0);

  function change(key: number, patch: Partial<Upload>) {
    setUploads((list) => list.map((u) => (u.key === key ? { ...u, ...patch } : u)));
  }

  const drop = (key: number) => setUploads((list) => list.filter((u) => u.key !== key));

  function start({ key, role, file }: Upload) {
    queue.current = queue.current.then(async () => {
      try {
        change(key, { status: copy.photos.preparing });
        const blob = await resize(file);
        await send(role, blob, (percent) =>
          change(key, { status: percent < 100 ? copy.photos.uploading(percent) : copy.photos.processing }),
        );
        // Refreshed first, so the photo doesn't vanish between the two.
        startTransition(() => {
          router.refresh();
          drop(key);
        });
      } catch (error) {
        const { message, retry } =
          error instanceof UploadError ? error : new UploadError(copy.photos.failed, true);
        change(key, { error: { message, retry } });
      }
    });
  }

  function add(role: PhotoRole, files: File[]) {
    let chosen = files;
    setNotice(null);
    if (role === "gallery") {
      const waiting = active.filter((u) => u.role === "gallery").length;
      const room = Math.max(0, MAX_GALLERY_PHOTOS - gallery.length - waiting);
      chosen = files.slice(0, room);
      if (chosen.length < files.length) {
        setNotice(copy.photos.skipped(files.length - chosen.length, MAX_GALLERY_PHOTOS));
      }
    }
    const added = chosen.map((file) => ({ key: ++nextKey.current, role, file, status: copy.photos.waiting }));
    // A new cover or portrait clears that slot's earlier failure.
    setUploads((list) => [...list.filter((u) => role === "gallery" || u.role !== role), ...added]);
    added.forEach(start);
  }

  function retry(upload: Upload) {
    change(upload.key, { error: undefined, status: copy.photos.waiting });
    start(upload);
  }

  function run(action: () => Promise<ActionResult>) {
    setNotice(null);
    startTransition(async () => {
      try {
        const result = await action();
        if (!result.ok) setNotice(result.message);
      } catch {
        setNotice(copy.wedding.saveFailed);
      }
      setRemoving(null);
    });
  }

  function progress(role: PhotoRole) {
    const rows = uploads.filter((u) => u.role === role);
    if (!rows.length) return null;
    return (
      <ul className="mt-3 border-t border-line">
        {rows.map((upload) => (
          <li key={upload.key} className="border-b border-line py-2">
            <p className="truncate text-sm font-semibold">{upload.file.name}</p>
            {upload.error ? (
              <div className="flex flex-wrap items-center gap-x-3">
                <p role="alert" className="text-sm font-medium text-danger">
                  {upload.error.message}
                </p>
                {upload.error.retry && (
                  <Button variant="quiet" className="px-0" onClick={() => retry(upload)}>
                    {copy.common.retry}
                  </Button>
                )}
                <Button variant="quiet" className="px-0" onClick={() => drop(upload.key)}>
                  {copy.photos.dismiss}
                </Button>
              </div>
            ) : (
              <p className="text-sm text-muted">{upload.status}</p>
            )}
          </li>
        ))}
      </ul>
    );
  }

  const removeButton = (photo: PhotoView) => (
    <Button
      variant="quiet"
      className="px-1! text-danger!"
      disabled={pending}
      aria-label={`${copy.photos.remove} ${photo.alt}`}
      onClick={() => setRemoving(photo.id)}
    >
      {copy.photos.remove}
    </Button>
  );

  const slots = [
    ["cover", copy.photos.cover, cover],
    ["bride", copy.photos.bride, bride],
    ["groom", copy.photos.groom, groom],
  ] as const;

  return (
    <div>
      {published && <p className="mb-6 text-sm text-muted">{copy.wedding.liveNote}</p>}

      {slots.map(([role, label, photo]) => (
        <section key={role} className="border-t border-line py-6">
          <h2 className="text-xl font-semibold">{label}</h2>
          {role === "cover" && <p className="text-sm text-muted">{copy.photos.coverHint}</p>}
          <div className="mt-3 flex items-start gap-4">
            <div className="relative aspect-[3/4] w-28 shrink-0 bg-line">
              {photo && <Image src={photo.src} alt={photo.alt} fill sizes="112px" className="object-cover" />}
            </div>
            <div className="flex flex-col items-start gap-1">
              <FileButton
                label={photo ? copy.photos.replace : copy.photos.add}
                accessibleLabel={`${photo ? copy.photos.replace : copy.photos.add}: ${label}`}
                disabled={active.some((u) => u.role === role)}
                onFiles={(files) => add(role, files)}
              />
              {photo && removeButton(photo)}
            </div>
          </div>
          {progress(role)}
        </section>
      ))}

      <section className="border-t border-line py-6">
        <h2 className="text-xl font-semibold">{copy.photos.gallery}</h2>
        <p className="text-sm text-muted">{copy.photos.galleryCount(gallery.length, MAX_GALLERY_PHOTOS)}</p>
        {gallery.length === 0 ? (
          <p className="mt-3 text-muted">{copy.photos.empty}</p>
        ) : (
          <ol className="mt-4 grid grid-cols-2 gap-x-3 gap-y-5 sm:grid-cols-3">
            {gallery.map((photo, index) => (
              <li key={photo.id}>
                <div className="relative aspect-square bg-line">
                  <Image src={photo.src} alt={photo.alt} fill sizes="180px" className="object-cover" />
                </div>
                <div className="flex justify-between">
                  <Button
                    variant="quiet"
                    className="min-w-11 px-0!"
                    disabled={pending || index === 0}
                    aria-label={`${copy.photos.earlier} ${photo.alt}`}
                    onClick={() => run(() => reorderPhoto(photo.id, "earlier"))}
                  >
                    ←
                  </Button>
                  {removeButton(photo)}
                  <Button
                    variant="quiet"
                    className="min-w-11 px-0!"
                    disabled={pending || index === gallery.length - 1}
                    aria-label={`${copy.photos.later} ${photo.alt}`}
                    onClick={() => run(() => reorderPhoto(photo.id, "later"))}
                  >
                    →
                  </Button>
                </div>
              </li>
            ))}
          </ol>
        )}
        {progress("gallery")}
        {notice && (
          <p role="alert" className="mt-3 font-medium text-danger">
            {notice}
          </p>
        )}
        <div className="mt-5">
          {gallery.length < MAX_GALLERY_PHOTOS ? (
            <FileButton label={copy.photos.addMany} multiple onFiles={(files) => add("gallery", files)} />
          ) : (
            <p className="text-muted">{copy.photos.full(MAX_GALLERY_PHOTOS)}</p>
          )}
        </div>
      </section>

      <p className="text-sm text-muted">{copy.photos.privacy}</p>

      <Dialog
        open={removing !== null}
        onClose={() => setRemoving(null)}
        title={copy.photos.removeTitle}
        actions={
          <>
            <Button variant="secondary" onClick={() => setRemoving(null)}>
              {copy.common.cancel}
            </Button>
            <Button
              variant="danger"
              pending={pending}
              pendingLabel={copy.photos.removing}
              onClick={() => removing && run(() => removePhoto(removing))}
            >
              {copy.photos.remove}
            </Button>
          </>
        }
      >
        <p>{copy.photos.removeBody}</p>
      </Dialog>
    </div>
  );
}

type FileButtonProps = {
  label: string;
  accessibleLabel?: string;
  multiple?: boolean;
  disabled?: boolean;
  onFiles: (files: File[]) => void;
};

/** A file input that looks like a button and stays reachable by keyboard. */
function FileButton({ label, accessibleLabel, multiple, disabled, onFiles }: FileButtonProps) {
  return (
    <label
      className={buttonClass(
        "secondary",
        `cursor-pointer focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-pandan ${disabled ? "pointer-events-none opacity-50" : ""}`,
      )}
    >
      {label}
      <input
        type="file"
        accept="image/*"
        multiple={multiple}
        disabled={disabled}
        aria-label={accessibleLabel}
        className="sr-only"
        onChange={(event) => {
          const files = Array.from(event.target.files ?? []);
          // Cleared so choosing the same file again still counts.
          event.target.value = "";
          if (files.length) onFiles(files);
        }}
      />
    </label>
  );
}
