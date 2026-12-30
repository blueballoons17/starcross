import { authorized, indexNowPayload } from "@/lib/discovery/indexnow.mjs";

export const runtime = "nodejs";
const headers = { "Cache-Control": "no-store", "X-Robots-Tag": "noindex" };
export async function POST(request: Request) {
  if (process.env.VERCEL_ENV && process.env.VERCEL_ENV !== "production") {
    return Response.json({ error: "Available only in production." }, { status: 404, headers });
  }
  if (!authorized(request.headers.get("authorization"), process.env.INDEXNOW_WEBHOOK_SECRET)) {
    return Response.json({ error: "Unauthorized." }, { status: 401, headers });
  }
  let payload;
  try {
    const text = await request.text();
    if (text.length > 20000) throw new Error("Request too large.");
    payload = indexNowPayload(JSON.parse(text).paths);
  } catch {
    return Response.json({ error: "Submit 1–100 published canonical paths only." }, { status: 400, headers });
  }
  try {
    const response = await fetch("https://api.indexnow.org/indexnow", {
      method: "POST",
      headers: { "Content-Type": "application/json; charset=utf-8" },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(10000),
    });
    if (!response.ok) {
      return Response.json({ error: "IndexNow rejected submission.", upstreamStatus: response.status }, { status: response.status === 429 ? 429 : 502, headers });
    }
    return Response.json({ accepted: payload.urlList.length, upstreamStatus: response.status }, { status: 200, headers });
  } catch {
    return Response.json({ error: "IndexNow unavailable." }, { status: 502, headers });
  }
}
