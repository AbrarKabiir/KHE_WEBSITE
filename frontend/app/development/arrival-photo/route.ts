import { readFile } from "node:fs/promises";
import { resolve } from "node:path";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  if (process.env.NODE_ENV !== "development") return new Response(null, { status: 404 });
  try {
    const photo = await readFile(
      resolve(process.cwd(), "../figma-reference/KHE Sanctuary Website/public/images/bld-01.jpg"),
    );
    return new Response(photo, {
      headers: { "Content-Type": "image/jpeg", "Cache-Control": "private, no-store" },
    });
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error;
    return Response.redirect(new URL("/photos/residences.jpg", request.url), 307);
  }
}
