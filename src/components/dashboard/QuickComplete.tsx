"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Plus, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Task, Member } from "@/types";

interface QuickCompleteProps {
  tasks: Task[];
  members: Member[];
}

export function QuickComplete({ tasks, members }: QuickCompleteProps) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [loading, setLoading] = useState<string | null>(null);

  async function handleComplete(memberId: string) {
    if (!selectedTask) return;
    setLoading(memberId);
    try {
      const res = await fetch("/api/completions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ task_id: selectedTask.id, member_id: memberId }),
      });
      if (!res.ok) throw new Error("Error al registrar la tarea");
      toast.success(`✅ ${selectedTask.name} completada!`);
      setOpen(false);
      setSelectedTask(null);
      router.refresh();
    } catch {
      toast.error("No se pudo registrar la tarea");
    } finally {
      setLoading(null);
    }
  }

  return (
    <>
      <Button
        size="lg"
        onClick={() => setOpen(true)}
        className="w-full rounded-xl gap-2 shadow-md"
      >
        <Plus className="w-5 h-5" />
        Marcar tarea hecha
      </Button>
      <Dialog open={open} onOpenChange={(v) => { setOpen(v); if (!v) setSelectedTask(null); }}>
      <DialogContent className="rounded-2xl max-w-sm mx-auto">
        <DialogHeader>
          <DialogTitle>
            {selectedTask ? "¿Quién la completó?" : "¿Qué tarea hiciste?"}
          </DialogTitle>
        </DialogHeader>

        {!selectedTask ? (
          <div className="space-y-2 max-h-80 overflow-y-auto pr-1">
            {tasks.length === 0 && (
              <p className="text-sm text-muted-foreground text-center py-4">
                No hay tareas. Agregá una primero.
              </p>
            )}
            {tasks.map((task) => (
              <button
                key={task.id}
                onClick={() => setSelectedTask(task)}
                className="w-full flex items-center justify-between p-3 rounded-xl border border-border hover:border-primary hover:bg-primary/5 transition-all text-left"
              >
                <span className="text-sm font-medium">{task.name}</span>
                <span className="text-xs font-semibold text-primary bg-primary/10 px-2 py-0.5 rounded-full">
                  {task.points} pts
                </span>
              </button>
            ))}
          </div>
        ) : (
          <div className="space-y-3">
            <div className="flex items-center gap-2 p-3 bg-primary/5 rounded-xl border border-primary/20">
              <span className="text-sm font-semibold text-primary">{selectedTask.name}</span>
              <span className="ml-auto text-xs text-primary">{selectedTask.points} pts</span>
            </div>
            <div className="space-y-2">
              {members.length === 0 && (
                <p className="text-sm text-muted-foreground text-center py-4">
                  No hay miembros. Agregá uno primero.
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
            <button
              onClick={() => setSelectedTask(null)}
              className="text-xs text-muted-foreground hover:text-foreground transition-colors w-full text-center pt-1"
            >
              ← Elegir otra tarea
            </button>
          </div>
        )}
      </DialogContent>
    </Dialog>
    </>
  );
}
