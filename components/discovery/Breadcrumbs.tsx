import Link from "next/link";
import { BreadcrumbListSchema } from "@/components/schema";

export type Breadcrumb = { name: string; path: string };
export function Breadcrumbs({ items, className = "text-stone-500" }: { items: Breadcrumb[]; className?: string }) {
  return (
    <nav aria-label="Breadcrumb" className={className}>
      <BreadcrumbListSchema items={items} />
      <ol className="flex flex-wrap items-center gap-2 text-xs">
        {items.map((item, index) => (
          <li key={item.path} className="flex items-center gap-2">
            {index > 0 && <span aria-hidden="true">/</span>}
            {index === items.length - 1 ? <span aria-current="page">{item.name}</span> : <Link href={item.path} className="underline-offset-2 hover:underline">{item.name}</Link>}
          </li>
        ))}
      </ol>
    </nav>
  );
}
