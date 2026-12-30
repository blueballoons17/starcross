import { EditorialHub } from "@/components/discovery/EditorialPage";
import { publicMetadata } from "@/lib/discovery/metadata";
export const dynamic = "force-static";
export const revalidate = 86400;
export function generateMetadata() { return publicMetadata("/guides"); }
export default function Page() { return <EditorialHub kind="guide" title="Dating guides" description="Practical, evidence-aware guidance on getting started with dating, profiles, conversations, and safety." path="/guides" />; }
