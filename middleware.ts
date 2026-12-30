import { NextResponse } from "next/server";
import type { NextRequest, NextFetchEvent } from "next/server";
import { recordTraffic } from "./lib/discovery/traffic-store";
import { getToken } from "next-auth/jwt";
import publicPaths from "./content/public-paths.json";
import articles from "./content/editorial.json";

const indexablePaths = new Set(publicPaths);
const markdownPaths = new Set(articles.map(article => (article.kind === "comparison" ? "/vs/" : article.kind === "guide" ? "/guides/" : "/") + article.slug));

// Routes that require login (but NOT a paid subscription — free tier can access these)
const PROTECTED_ROUTES = ["/discover", "/matches", "/messages", "/astrology", "/profile", "/chat"];

// Public routes that never redirect
const PUBLIC_ROUTES = ["/", "/login", "/signup", "/pricing", "/api", "/_next", "/favicon", "/public"];

function isProtected(pathname: string): boolean {
  return PROTECTED_ROUTES.some((r) => pathname === r || pathname.startsWith(r + "/"));
}

function isPublic(pathname: string): boolean {
  return PUBLIC_ROUTES.some((r) => pathname === r || pathname.startsWith(r + "/") || pathname.startsWith(r));
}

export async function middleware(request: NextRequest, event: NextFetchEvent) {
  const { pathname } = request.nextUrl;
  // Only canonicalize explicitly indexed marketing paths. Never modify account IDs,
  // API requests, asset URLs, case-sensitive checkout parameters or auth tokens.
  const lower = pathname.toLowerCase();
  if (pathname !== lower && indexablePaths.has(lower) && (request.method === "GET" || request.method === "HEAD")) {
    const url = request.nextUrl.clone();
    url.pathname = lower;
    return NextResponse.redirect(url, 301);
  }

  if (request.method === "GET" && indexablePaths.has(pathname) && process.env.DISCOVERY_TRAFFIC_ENABLED === "true") {
    event.waitUntil(recordTraffic(pathname, request.headers.get("user-agent") ?? "", request.headers.get("referer") ?? ""));
  }

  if ((request.method === "GET" || request.method === "HEAD") && markdownPaths.has(pathname) && (request.nextUrl.searchParams.get("format") === "md" || /(?:^|,)\s*text\/markdown(?:\s*;[^,]*)?(?:,|$)/i.test(request.headers.get("accept") ?? ""))) {
    const url = request.nextUrl.clone();
    url.pathname = "/api/discovery-markdown";
    url.search = "";
    url.searchParams.set("path", pathname);
    return NextResponse.rewrite(url);
  }

  // Let public routes and API routes through
  if (isPublic(pathname)) return NextResponse.next();
  // Only apply login gate to protected app routes
  if (!isProtected(pathname)) return NextResponse.next();

  const token = await getToken({
    req: request,
    secret: process.env.NEXTAUTH_SECRET,
  });

  // Not logged in → send to login
  if (!token) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("callbackUrl", pathname);
    return NextResponse.redirect(loginUrl);
  }

  // Logged in (free or paid) → let through; limits enforced at the API level
  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!api/|_next/|.*\\.).*)"],
};
