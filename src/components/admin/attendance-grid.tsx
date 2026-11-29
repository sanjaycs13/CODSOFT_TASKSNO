"use client";

import { useActionState, useRef } from "react";
import { AlertCircle, CheckCircle2, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import type { FormAction, FormState } from "@/lib/form-types";
import { cn } from "@/lib/utils";

type Status = "PRESENT" | "ABSENT" | "LEAVE";
type Student = { id: string; name: string; code: string; status: Status | null };
const OPTIONS: { value: Status; label: string; tone: string }[] = [
  { value: "PRESENT", label: "Present", tone: "has-[:checked]:border-success has-[:checked]:bg-success/15 has-[:checked]:text-success" },
  { value: "ABSENT", label: "Absent", tone: "has-[:checked]:border-destructive has-[:checked]:bg-destructive/15 has-[:checked]:text-destructive" },
  { value: "LEAVE", label: "Leave", tone: "has-[:checked]:border-warning has-[:checked]:bg-warning/20 has-[:checked]:text-amber-700 dark:has-[:checked]:text-warning" },
];

/** Shared by admin and teacher attendance pages. The server action re-checks permissions. */
export function AttendanceGrid({ students, action }: { students: Student[]; action: FormAction }) {
  const [state, formAction, pending] = useActionState<FormState, FormData>(action, {});
  const formRef = useRef<HTMLFormElement>(null);

  function markAllPresent() {
    formRef.current?.querySelectorAll<HTMLInputElement>('input[type="radio"][value="PRESENT"]').forEach((el) => (el.checked = true));
  }

  return (
    <form ref={formRef} action={formAction}>
      <Card className="overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b p-4">
          <p className="text-sm text-muted-foreground">{students.length} students</p>
          <Button type="button" variant="outline" size="sm" onClick={markAllPresent}>Mark all present</Button>
        </div>
        <ul className="divide-y">
          {students.map((s) => (
            <li key={s.id} className="flex flex-wrap items-center justify-between gap-3 px-4 py-3">
              <div>
                <p className="text-sm font-medium">{s.name}</p>
                <p className="text-xs text-muted-foreground">{s.code}</p>
              </div>
              <fieldset className="flex gap-2">
                <legend className="sr-only">Attendance for {s.name}</legend>
                {OPTIONS.map((o) => (
                  <label key={o.value} className={cn("cursor-pointer rounded-lg border border-input px-3 py-1.5 text-xs font-semibold transition-colors hover:bg-accent", o.tone)}>
                    <input type="radio" name={`status_${s.id}`} value={o.value} defaultChecked={s.status === o.value} className="sr-only" />
                    {o.label}
                  </label>
                ))}
              </fieldset>
            </li>
          ))}
        </ul>
      </Card>
      {state.message && (
        <div role={state.ok ? "status" : "alert"} className={cn("mt-4 flex items-start gap-2 rounded-[10px] px-3.5 py-3 text-sm", state.ok ? "bg-success/10 text-success" : "bg-destructive/10 text-destructive")}>
          {state.ok ? <CheckCircle2 className="mt-0.5 h-4 w-4" aria-hidden /> : <AlertCircle className="mt-0.5 h-4 w-4" aria-hidden />}
          {state.message}
        </div>
      )}
      <Button type="submit" className="mt-4" disabled={pending}>
        {pending ? (<><Loader2 className="animate-spin" aria-hidden /> Saving...</>) : "Save attendance"}
      </Button>
    </form>
  );
}
