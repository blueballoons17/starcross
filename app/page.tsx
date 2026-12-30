import { publicMetadata } from "@/lib/discovery/metadata";
import HomePage from "@/components/marketing/HomePage";
import { SoftwareApplicationSchema } from "@/components/schema";

export const dynamic = "force-static";
export const revalidate = 3600;

export function generateMetadata() { return publicMetadata("/"); }

export default function Page() {
  return <><SoftwareApplicationSchema /><HomePage /></>;
}
