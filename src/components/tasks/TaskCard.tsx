"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Pencil, Trash2, CheckCircle2, Loader2 } from "lucide-react";
import { Task, Member } from "@/types";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { TaskForm } from "./TaskForm";

interface TaskCardProps {
  task: Task;
  members: Member[];
}

export function TaskCard({ task, members }: TaskCardProps) {
  const router = useRouter();
  const [editOpen, setEditOpen] = useState(false);
  const [doneOpen, setDoneOpen] = useState(false);
  const [loading, setLoading] = useState<string | null>(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  async function handleComplete(memberId: string) {
    setLoading(memberId);
    try {
      const res = await fetch("/api/completions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ task_id: task.id, member_id: memberId }),
      });
      if (!res.ok) throw new Error("Error al registrar");
      toast.success(`✅ ${task.name} completada!`);
      setDoneOpen(false);
      router.refresh();
    } catch {
      toast.error("No se pudo registrar");
    } finally {
      setLoading(null);
    }
  }

  async function handleDelete() {
    if (!confirm(`¿Eliminar "${task.name}"?`)) return;
    setDeleteLoading(true);
    try {
      const res = await fetch(`/api/tasks/${task.id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Error al eliminar");
      toast.success("Tarea eliminada");
      router.refresh();
    } catch {
      toast.error("No se pudo eliminar");
    } finally {
      setDeleteLoading(false);
    }
  }

  return (
    <>
      <div className="bg-white rounded-2xl p-4 shadow-sm border border-border flex items-center gap-3">
        <button
          onClick={() => setDoneOpen(true)}
          className="w-9 h-9 rounded-full bg-emerald-50 hover:bg-emerald-100 flex items-center justify-center text-emerald-500 transition-colors flex-shrink-0"
          title="Marcar como hecha"
        >
          <CheckCircle2 className="w-5 h-5" />
        </button>

        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold truncate">{task.name}</p>
        </div>

        <span className="text-xs font-bold text-primary bg-primary/10 px-2.5 py-1 rounded-full flex-shrink-0">
          {task.points} pts
        </span>

        <div className="flex items-center gap-1 flex-shrink-0">
          <button
            onClick={() => setEditOpen(true)}
            className="w-8 h-8 rounded-lg hover:bg-muted flex items-center justify-center text-muted-foreground hover:text-foreground transition-colors"
          >
            <Pencil className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={handleDelete}
            disabled={deleteLoading}
            className="w-8 h-8 rounded-lg hover:bg-destructive/10 flex items-center justify-center text-muted-foreground hover:text-destructive transition-colors"
          >
            {deleteLoading ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Trash2 className="w-3.5 h-3.5" />
            )}
          </button>
        </div>
      </div>

      <TaskForm
        open={editOpen}
        onClose={() => setEditOpen(false)}
        onSuccess={() => router.refresh()}
        task={task}
      />

      <Dialog open={doneOpen} onOpenChange={setDoneOpen}>
        <DialogContent className="rounded-2xl max-w-sm mx-auto">
          <DialogHeader>
            <DialogTitle>¿Quién completó esta tarea?</DialogTitle>
          </DialogHeader>
          <div className="mt-1 mb-2 flex items-center gap-2 p-3 bg-primary/5 rounded-xl">
            <span className="text-sm font-semibold text-primary">{task.name}</span>
            <span className="ml-auto text-xs text-primary font-bold">{task.points} pts</span>
          </div>
          <div className="space-y-2">
            {members.length === 0 && (
              <p className="text-sm text-muted-foreground text-center py-4">
                No hay miembros. Agregá uno en la sección de Miembros.
              </p>
            )}
            {members.map((member) => (
              <button
                key={member.id}
                onClick={() => handleComplete(member.id)}
                disabled={loading !== null}
                className="w-full flex items-center gap-3 p-3 rounded-xl border border-border hover:border-primary hover:bg-primary/5 transition-all disabled:opacity-60"
              >
                <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary font-semibold text-sm">
                  {member.name.charAt(0).toUpperCase()}
                </div>
                <span className="text-sm font-medium">{member.name}</span>
                {loading === member.id && (
                  <Loader2 className="w-4 h-4 animate-spin ml-auto text-primary" />
                )}
              </button>
            ))}
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
