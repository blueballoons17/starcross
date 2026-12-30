import HomePage from "@/components/marketing/HomePage";
import { SoftwareApplicationSchema } from "@/components/schema";

export const dynamic = "force-static";
export const revalidate = 3600;

export default function Page() {
  return <><SoftwareApplicationSchema /><HomePage /></>;
}
