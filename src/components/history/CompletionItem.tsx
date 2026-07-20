"use client";

import { useState } from "react";
import { toast } from "sonner";
import { CheckCircle2, Pencil, Trash2, Loader2 } from "lucide-react";
import { TaskCompletion } from "@/types";
import { formatTimeAgo, formatDateTime, formatPoints } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

interface CompletionItemProps {
  completion: TaskCompletion;
  showDate?: boolean;
  editable?: boolean;
  onUpdated?: (completion: TaskCompletion) => void;
  onDeleted?: (id: string) => void;
}

function toDatetimeLocalValue(iso: string): string {
  const d = new Date(iso);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export function CompletionItem({
  completion,
  showDate,
  editable,
  onUpdated,
  onDeleted,
}: CompletionItemProps) {
  const [editOpen, setEditOpen] = useState(false);
  const [dateValue, setDateValue] = useState(
    toDatetimeLocalValue(completion.completed_at)
  );
  const [saving, setSaving] = useState(false);
  const [deleteLoading, setDeleteLoading] = useState(false);

  async function handleSaveDate(e: React.FormEvent) {
    e.preventDefault();
    if (!dateValue) return;
    setSaving(true);
    try {
      const res = await fetch(`/api/completions/${completion.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          completed_at: new Date(dateValue).toISOString(),
        }),
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error ?? "Error al actualizar");
      }
      const updated: TaskCompletion = await res.json();
      toast.success("Fecha actualizada");
      onUpdated?.(updated);
      setEditOpen(false);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Error inesperado");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (
      !confirm(
        `¿Eliminar "${completion.task?.name}" del historial?`
      )
    ) {
      return;
    }
    setDeleteLoading(true);
    try {
      const res = await fetch(`/api/completions/${completion.id}`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error("Error al eliminar");
      toast.success("Registro eliminado");
      onDeleted?.(completion.id);
    } catch {
      toast.error("No se pudo eliminar");
    } finally {
      setDeleteLoading(false);
    }
  }

  function handleEditOpenChange(open: boolean) {
    if (open) {
      setDateValue(toDatetimeLocalValue(completion.completed_at));
    }
    setEditOpen(open);
  }

  return (
    <>
      <div className="flex items-center gap-3 px-4 py-3">
        <div className="w-8 h-8 rounded-full bg-emerald-50 flex items-center justify-center flex-shrink-0">
          <CheckCircle2 className="w-4 h-4 text-emerald-500" />
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold truncate">{completion.task?.name}</p>
          <p className="text-xs text-muted-foreground">
            <span className="font-medium text-foreground/70">
              {completion.member?.name}
            </span>
            {" · "}
            {showDate
              ? formatDateTime(completion.completed_at)
              : formatTimeAgo(completion.completed_at)}
          </p>
        </div>
        <span className="text-xs font-bold text-primary bg-primary/10 px-2.5 py-1 rounded-full flex-shrink-0">
          +{formatPoints(completion.points_earned)}
        </span>

        {editable && (
          <div className="flex items-center gap-1 flex-shrink-0">
            <button
              type="button"
              onClick={() => handleEditOpenChange(true)}
              className="w-8 h-8 rounded-lg hover:bg-muted flex items-center justify-center text-muted-foreground hover:text-foreground transition-colors"
              title="Editar fecha"
            >
              <Pencil className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={handleDelete}
              disabled={deleteLoading}
              className="w-8 h-8 rounded-lg hover:bg-destructive/10 flex items-center justify-center text-muted-foreground hover:text-destructive transition-colors"
              title="Eliminar del historial"
            >
              {deleteLoading ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Trash2 className="w-3.5 h-3.5" />
              )}
            </button>
          </div>
        )}
      </div>

      <Dialog open={editOpen} onOpenChange={handleEditOpenChange}>
        <DialogContent className="rounded-2xl max-w-sm mx-auto">
          <DialogHeader>
            <DialogTitle>Editar fecha</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSaveDate} className="space-y-4 mt-2">
            <div className="p-3 bg-primary/5 rounded-xl">
              <p className="text-sm font-semibold text-primary truncate">
                {completion.task?.name}
              </p>
              <p className="text-xs text-muted-foreground mt-0.5">
                {completion.member?.name}
              </p>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor={`completion-date-${completion.id}`}>
                Fecha y hora
              </Label>
              <Input
                id={`completion-date-${completion.id}`}
                type="datetime-local"
                value={dateValue}
                onChange={(e) => setDateValue(e.target.value)}
                className="rounded-xl"
                required
              />
            </div>
            <Button
              type="submit"
              disabled={saving || !dateValue}
              className="w-full rounded-xl"
            >
              {saving && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
              Guardar cambios
            </Button>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}
