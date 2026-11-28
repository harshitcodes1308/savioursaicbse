import { readFile } from "node:fs/promises";
import path from "node:path";
import { NextResponse } from "next/server";
import { isEbookId } from "@/lib/ebook-access";
import { getEbookCoverUrl } from "@/lib/ebook-storage";

/**
 * Cover image for a Sidekick e-book. Covers are generated from page 1 of each
 * PDF and uploaded with the PDFs (`npm run ebooks:publish`), so adding a book
 * never needs a commit or redeploy. Redirects to a short-lived signed Blob
 * link; in local dev without Blob it reads ./private-ebooks/covers.
 * A 404 makes <EbookCover> fall back to its styled title card.
 */
export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;
    if (!isEbookId(id)) return NextResponse.json({ error: "Not found" }, { status: 404 });

    try {
        const url = await getEbookCoverUrl(id);
        if (url) {
            return NextResponse.redirect(url, {
                status: 307,
                // Shorter than the signed link's lifetime, so a cached redirect never points at an expired link.
                headers: { "Cache-Control": "public, max-age=600" },
            });
        }
        if (process.env.NODE_ENV === "production") {
            return NextResponse.json({ error: "Not found" }, { status: 404 });
        }
        const file = await readFile(path.join(process.cwd(), "private-ebooks", "covers", `${id}.webp`));
        return new NextResponse(new Uint8Array(file), {
            headers: { "Content-Type": "image/webp", "Cache-Control": "no-store" },
        });
    } catch {
        return NextResponse.json({ error: "Not found" }, { status: 404 });
    }
}
