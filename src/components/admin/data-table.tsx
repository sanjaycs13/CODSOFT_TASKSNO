import type { LucideIcon } from "lucide-react";
import { Inbox } from "lucide-react";
import { EmptyState } from "@/components/shared/empty-state";
import { Card } from "@/components/ui/card";

export type TableRow = { id: string; cells: React.ReactNode[]; actions?: React.ReactNode };

export function DataTable({ columns, rows, emptyTitle = "Nothing here yet", emptyText, emptyIcon = Inbox, actionsLabel = "Actions" }: {
  columns: string[];
  rows: TableRow[];
  emptyTitle?: string;
  emptyText?: string;
  emptyIcon?: LucideIcon;
  actionsLabel?: string;
}) {
  if (rows.length === 0) return <EmptyState title={emptyTitle} description={emptyText} icon={emptyIcon} />;
  const hasActions = rows.some((r) => r.actions);
  return (
    <Card className="overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[640px] text-sm">
          <thead>
            <tr className="border-b bg-muted/50 text-left text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              {columns.map((c) => (
                <th key={c} scope="col" className="px-4 py-3">{c}</th>
              ))}
              {hasActions && <th scope="col" className="px-4 py-3 text-right">{actionsLabel}</th>}
            </tr>
          </thead>
          <tbody className="divide-y">
            {rows.map((r) => (
              <tr key={r.id} className="transition-colors hover:bg-muted/40">
                {r.cells.map((c, i) => (
                  <td key={i} className="px-4 py-3.5 align-middle">{c}</td>
                ))}
                {hasActions && <td className="px-4 py-2 text-right"><div className="flex items-center justify-end gap-1">{r.actions}</div></td>}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  );
}
