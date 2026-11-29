import Link from "next/link";
import { Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { Option } from "@/lib/form-types";

type Filter = { name: string; label: string; options: Option[]; value?: string };

/** Plain GET form: works without JavaScript and keeps filters in the URL. */
export function FilterBar({ action, search, searchPlaceholder = "Search", filters = [] }: { action: string; search?: string; searchPlaceholder?: string; filters?: Filter[] }) {
  const active = !!search || filters.some((f) => f.value);
  return (
    <form action={action} method="get" className="mb-5 flex flex-wrap items-end gap-3">
      <div className="relative min-w-[220px] flex-1 sm:max-w-sm">
        <Search className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-muted-foreground" aria-hidden />
        <input name="q" defaultValue={search} placeholder={searchPlaceholder} aria-label="Search" className="h-11 w-full rounded-[10px] border border-input bg-card pl-10 pr-3 text-sm shadow-sm placeholder:text-muted-foreground" />
      </div>
      {filters.map((f) => (
        <select key={f.name} name={f.name} defaultValue={f.value ?? ""} aria-label={f.label} className="h-11 rounded-[10px] border border-input bg-card px-3 text-sm shadow-sm">
          <option value="">{f.label}</option>
          {f.options.map((o) => (
            <option key={o.value} value={o.value}>{o.label}</option>
          ))}
        </select>
      ))}
      <Button type="submit" variant="outline">Apply</Button>
      {active && (
        <Button asChild variant="ghost"><Link href={action}>Reset</Link></Button>
      )}
    </form>
  );
}
