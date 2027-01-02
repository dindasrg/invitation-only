import { makeShareImage, readFile } from "@/lib/data/photo-files";

/** Public: the unguessable path is the only protection. A photo's files never change. */
export async function GET(_request: Request, { params }: RouteContext<"/media/[...key]">) {
  const { key } = await params;
  const share = key.at(-1) === "share.jpg";
  const file = share
    ? await makeShareImage(key.slice(0, -1).join("/"))
    : await readFile(key.join("/"));
  if (!file) return new Response(null, { status: 404 });
  return new Response(file, {
    headers: {
      "Content-Type": share ? "image/jpeg" : "image/webp",
      "Cache-Control": "public, max-age=31536000, immutable",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
