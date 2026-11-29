"use client";

import { useRef, useTransition } from "react";
import { Loader2, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";

type Result = { ok: boolean; message?: string };

/** Delete with a confirmation dialog. `action` is a server action already bound to the record id. */
export function DeleteButton({ action, itemName, label = "Delete" }: { action: () => Promise<Result>; itemName: string; label?: string }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [pending, startTransition] = useTransition();

  function confirmDelete() {
    startTransition(async () => {
      const result = await action();
      ref.current?.close();
      if (result.ok) toast.success(`${itemName} deleted`);
      else toast.error(result.message ?? "Could not delete");
    });
  }

  return (
    <>
      <Button type="button" variant="ghost" size="sm" className="text-destructive hover:bg-destructive/10 hover:text-destructive" onClick={() => ref.current?.showModal()} aria-label={`${label} ${itemName}`}>
        <Trash2 /> <span className="hidden sm:inline">{label}</span>
      </Button>
      <dialog ref={ref} className="w-[min(92vw,420px)] rounded-2xl border bg-card p-6 text-card-foreground shadow-lift backdrop:bg-black/50">
        <h2 className="text-lg font-semibold">Delete {itemName}?</h2>
        <p className="mt-2 text-sm text-muted-foreground">This action cannot be undone. Records linked to it may prevent deletion.</p>
        <div className="mt-6 flex justify-end gap-3">
          <Button type="button" variant="outline" onClick={() => ref.current?.close()} disabled={pending}>Cancel</Button>
          <Button type="button" variant="destructive" onClick={confirmDelete} disabled={pending}>
            {pending && <Loader2 className="animate-spin" aria-hidden />} Delete
          </Button>
        </div>
      </dialog>
    </>
  );
}
