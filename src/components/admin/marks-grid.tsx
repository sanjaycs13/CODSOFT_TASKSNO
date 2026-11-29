"use client";

import { useActionState } from "react";
import { AlertCircle, CheckCircle2, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import type { FormAction, FormState } from "@/lib/form-types";
import { cn } from "@/lib/utils";

type Row = { id: string; name: string; code: string; marks: string };

/** Shared by admin and teacher results pages. The server action validates marks against the maximum. */
export function MarksGrid({ rows, maxMarks, action }: { rows: Row[]; maxMarks: number; action: FormAction }) {
  const [state, formAction, pending] = useActionState<FormState, FormData>(action, {});
  return (
    <form action={formAction}>
      <Card className="overflow-hidden">
        <div className="divide-y" key={state.values ? JSON.stringify(state.values) : "initial"}>
          {rows.map((r) => (
            <div key={r.id} className="flex flex-wrap items-center justify-between gap-3 px-4 py-3">
              <div>
                <p className="text-sm font-medium">{r.name}</p>
                <p className="text-xs text-muted-foreground">{r.code}</p>
              </div>
              <div className="flex items-center gap-2">
                <label htmlFor={`marks_${r.id}`} className="sr-only">Marks for {r.name}</label>
                <input id={`marks_${r.id}`} name={`marks_${r.id}`} type="number" inputMode="decimal" min={0} max={maxMarks} step="0.5" defaultValue={state.values?.[`marks_${r.id}`] ?? r.marks} className="h-10 w-24 rounded-[10px] border border-input bg-card px-3 text-right text-sm" />
                <span className="text-sm text-muted-foreground">/ {maxMarks}</span>
              </div>
            </div>
          ))}
        </div>
      </Card>
      {state.message && (
        <div role={state.ok ? "status" : "alert"} className={cn("mt-4 flex items-start gap-2 rounded-[10px] px-3.5 py-3 text-sm", state.ok ? "bg-success/10 text-success" : "bg-destructive/10 text-destructive")}>
          {state.ok ? <CheckCircle2 className="mt-0.5 h-4 w-4" aria-hidden /> : <AlertCircle className="mt-0.5 h-4 w-4" aria-hidden />}
          {state.message}
        </div>
      )}
      <Button type="submit" className="mt-4" disabled={pending}>
        {pending ? (<><Loader2 className="animate-spin" aria-hidden /> Saving...</>) : "Save marks"}
      </Button>
    </form>
  );
}
