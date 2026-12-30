import { Redis } from "@upstash/redis";
import { classifyTraffic } from "./traffic.mjs";
import paths from "@/content/public-paths.json";

const published = new Set(paths);
function redis() {
  return process.env.DISCOVERY_TRAFFIC_ENABLED === "true" && process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN
    ? new Redis({url: process.env.UPSTASH_REDIS_REST_URL, token: process.env.UPSTASH_REDIS_REST_TOKEN}) : null;
}
export async function recordTraffic(path: string, ua: string, referrer: string) {
  if (process.env.VERCEL_ENV !== "production" || !published.has(path)) return;
  const signal = classifyTraffic(ua, referrer);
  const client = redis();
  if (!signal || !client) return;
  const day = new Date().toISOString().slice(0,10);
  const key = "discovery:v1:" + signal.kind + ":" + day;
  // Store only aggregate counts, never full user agents, referral URLs, user IDs or IP addresses.
  try {
    await client.multi().hincrby(key, signal.source + "|" + path, 1).expire(key, 60 * 60 * 24 * 90).exec();
  } catch { /* Analytics must not interrupt page requests. */ }
}
export async function trafficReport(kind: "bot" | "referral", days = 30) {
  const client = redis();
  if (!client) return null;
  const dates = Array.from({length: days}, (_, i) => new Date(Date.now() - i * 86400000).toISOString().slice(0,10));
  const rows = await Promise.all(dates.map(async day => ({day, counts: await client.hgetall<Record<string, number>>("discovery:v1:" + kind + ":" + day) ?? {}})));
  return rows;
}
