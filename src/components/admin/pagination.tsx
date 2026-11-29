import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";

export function Pagination({ page, pages, total, basePath, params = {} }: { page: number; pages: number; total: number; basePath: string; params?: Record<string, string | undefined> }) {
  const href = (p: number) => {
    const sp = new URLSearchParams();
    for (const [k, v] of Object.entries(params)) if (v) sp.set(k, v);
    sp.set("page", String(p));
    return `${basePath}?${sp.toString()}`;
  };
  return (
    <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-sm text-muted-foreground">
      <p>{total} {total === 1 ? "record" : "records"}. Page {page} of {pages}</p>
      <div className="flex gap-2">
        {page > 1 ? (
          <Button asChild variant="outline" size="sm"><Link href={href(page - 1)}><ChevronLeft /> Previous</Link></Button>
        ) : (
          <Button variant="outline" size="sm" disabled><ChevronLeft /> Previous</Button>
        )}
        {page < pages ? (
          <Button asChild variant="outline" size="sm"><Link href={href(page + 1)}>Next <ChevronRight /></Link></Button>
        ) : (
          <Button variant="outline" size="sm" disabled>Next <ChevronRight /></Button>
        )}
      </div>
    </div>
  );
}
