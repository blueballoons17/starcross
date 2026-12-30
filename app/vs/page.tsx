import { EditorialHub } from "@/components/discovery/EditorialPage";
import { publicMetadata } from "@/lib/discovery/metadata";
export const dynamic = "force-static";
export const revalidate = 86400;
export function generateMetadata() { return publicMetadata("/vs"); }
export default function Page() { return <EditorialHub kind="comparison" title="Dating app comparisons" description="Feature-based comparisons of dating apps, with published sources, caveats and practical selection criteria." path="/vs" />; }
