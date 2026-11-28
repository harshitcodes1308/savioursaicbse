// Uploads Sidekick ebooks to the PRIVATE Vercel Blob store:
//   sidekick/full/<id>.pdf     (owners only, via short-lived signed links)
//   sidekick/preview/<id>.pdf  (first 5 pages, any signed-in user)
//   sidekick/covers/<id>.webp  (page-1 cover for the library)
//
// Normally run via `npm run ebooks:publish`, which builds previews and covers
// first. Needs BLOB_READ_WRITE_TOKEN (in .env) for a *private* Blob store.
import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { put } from "@vercel/blob";

if (!process.env.BLOB_READ_WRITE_TOKEN) {
  console.error("BLOB_READ_WRITE_TOKEN is not set. Copy it from Vercel → Storage → your private Blob store.");
  process.exit(1);
}

const ROOT = path.resolve(import.meta.dirname, "../..");

const FOLDERS = [
  { folder: "full", ext: ".pdf", contentType: "application/pdf" },
  { folder: "preview", ext: ".pdf", contentType: "application/pdf" },
  { folder: "covers", ext: ".webp", contentType: "image/webp" },
];

for (const { folder, ext, contentType } of FOLDERS) {
  const dir = path.join(ROOT, "private-ebooks", folder);
  const files = (await readdir(dir).catch(() => [])).filter((f) => f.endsWith(ext));
  for (const file of files) {
    const body = await readFile(path.join(dir, file));
    const pathname = `sidekick/${folder}/${file}`;
    await put(pathname, body, {
      access: "private",
      contentType,
      addRandomSuffix: false,
      allowOverwrite: true,
      multipart: body.length > 5 * 1024 * 1024,
    });
    console.log(`uploaded ${pathname} (${(body.length / 1024 / 1024).toFixed(1)} MB)`);
  }
}
console.log("Done. PDFs, previews and covers are in private Blob storage. No redeploy needed.");
