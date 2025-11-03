import { NextRequest } from "next/server";
import { scrapeUrl } from "@/lib/scrape";

export const runtime = "nodejs"; // cheerio needs Node.js runtime

export async function POST(req: NextRequest) {
  try {
    const { url, selector } = await req.json();

    if (!url || typeof url !== "string") {
      return new Response(JSON.stringify({ error: "Missing 'url'" }), { status: 400 });
    }

    const result = await scrapeUrl(url, selector);

    return new Response(JSON.stringify(result), {
      headers: { "Content-Type": "application/json" },
    });
  } catch (err: any) {
    return new Response(
      JSON.stringify({ error: err?.message || "Unexpected error" }),
      { status: 500 }
    );
  }
}
