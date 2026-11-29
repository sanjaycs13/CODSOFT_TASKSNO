"use client";

import Link from "next/link";
import { useActionState } from "react";
import { AlertCircle, CheckCircle2, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { Field, FormAction, FormState, FormValues } from "@/lib/form-types";
import { cn } from "@/lib/utils";

const controlClass =
  "flex w-full rounded-[10px] border border-input bg-card px-3.5 text-sm shadow-sm transition-colors placeholder:text-muted-foreground disabled:opacity-50 aria-[invalid=true]:border-destructive";

export function ResourceForm({
  fields, action, defaults = {}, submitLabel = "Save", cancelHref,
}: {
  fields: Field[];
  action: FormAction;
  defaults?: FormValues;
  submitLabel?: string;
  cancelHref?: string;
}) {
  const [state, formAction, pending] = useActionState<FormState, FormData>(action, {});
  const error = (name: string) => state.fieldErrors?.[name]?.[0];
  const value = (name: string) => state.values?.[name] ?? (typeof defaults[name] === "string" ? (defaults[name] as string) : "");

  return (
    <form action={formAction} className="space-y-6">
      <div key={state.values ? JSON.stringify(state.values) : "initial"} className="grid gap-5 sm:grid-cols-2">
        {fields.map((f) => {
          const id = `f-${f.name}`;
          const err = error(f.name);
          const describedBy = err ? `${id}-error` : f.hint ? `${id}-hint` : undefined;
          if (f.type === "checkbox") {
            return (
              <label key={f.name} className="flex cursor-pointer items-center gap-2 text-sm sm:col-span-2">
                <input type="checkbox" name={f.name} defaultChecked={defaults[f.name] === true || state.values?.[f.name] === "on"} className="h-4 w-4 rounded border-input accent-primary" />
                {f.label}
              </label>
            );
          }
          return (
            <div key={f.name} className={cn("space-y-2", (f.wide || f.type === "textarea") && "sm:col-span-2")}>
              <Label htmlFor={id}>
                {f.label} {f.required && <span className="text-destructive" aria-hidden>*</span>}
              </Label>
              {f.type === "select" ? (
                <select id={id} name={f.name} required={f.required} defaultValue={value(f.name)} aria-invalid={!!err} aria-describedby={describedBy} className={cn(controlClass, "h-11")}>
                  <option value="">{f.required ? "Select..." : "None"}</option>
                  {f.options?.map((o) => (
                    <option key={o.value} value={o.value}>{o.label}</option>
                  ))}
                </select>
              ) : f.type === "textarea" ? (
                <textarea id={id} name={f.name} required={f.required} rows={4} defaultValue={value(f.name)} placeholder={f.placeholder} aria-invalid={!!err} aria-describedby={describedBy} className={cn(controlClass, "py-2.5")} />
              ) : (
                <Input id={id} name={f.name} type={f.type ?? "text"} required={f.required} step={f.step} defaultValue={f.type === "password" ? "" : value(f.name)} placeholder={f.placeholder} autoComplete={f.type === "password" ? "new-password" : "off"} aria-invalid={!!err} aria-describedby={describedBy} />
              )}
              {err ? (
                <p id={`${id}-error`} className="text-xs font-medium text-destructive">{err}</p>
              ) : f.hint ? (
                <p id={`${id}-hint`} className="text-xs text-muted-foreground">{f.hint}</p>
              ) : null}
            </div>
          );
        })}
      </div>

      {state.message && (
        <div role={state.ok ? "status" : "alert"} className={cn("flex items-start gap-2 rounded-[10px] px-3.5 py-3 text-sm", state.ok ? "bg-success/10 text-success" : "bg-destructive/10 text-destructive")}>
          {state.ok ? <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden /> : <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />}
          {state.message}
        </div>
      )}

      <div className="flex flex-wrap gap-3">
        <Button type="submit" disabled={pending}>
          {pending ? (<><Loader2 className="animate-spin" aria-hidden /> Saving...</>) : submitLabel}
        </Button>
        {cancelHref && (
          <Button asChild variant="outline"><Link href={cancelHref}>Cancel</Link></Button>
        )}
      </div>
    </form>
  );
}
