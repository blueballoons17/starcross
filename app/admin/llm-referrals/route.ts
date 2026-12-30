import type { NextRequest } from "next/server";
import { trafficDashboard } from "@/lib/discovery/traffic-admin";
export const dynamic = "force-dynamic";
export async function GET(request: NextRequest) { return trafficDashboard(request, "referral"); }
