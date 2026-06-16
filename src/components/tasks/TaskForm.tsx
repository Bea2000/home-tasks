"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Task } from "@/types";

interface TaskFormProps {
  open: boolean;
  onClose: () => void;
  onSuccess: () => void;
  task?: Task;
}

export function TaskForm({ open, onClose, onSuccess, task }: TaskFormProps) {
  const [name, setName] = useState(task?.name ?? "");
  const [points, setPoints] = useState(String(task?.points ?? 5));
  const [loading, setLoading] = useState(false);

  const isEdit = Boolean(task);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return;
    setLoading(true);
    try {
      const url = isEdit ? `/api/tasks/${task!.id}` : "/api/tasks";
      const method = isEdit ? "PUT" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: name.trim(), points: Number(points) }),
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error ?? "Error al guardar");
      }
      toast.success(isEdit ? "Tarea actualizada" : "Tarea creada");
      onSuccess();
      onClose();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Error inesperado");
    } finally {
      setLoading(false);
    }
  }

  function handleOpenChange(v: boolean) {
    if (!v) {
      setName(task?.name ?? "");
      setPoints(String(task?.points ?? 5));
      onClose();
    }
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="rounded-2xl max-w-sm mx-auto">
        <DialogHeader>
          <DialogTitle>{isEdit ? "Editar tarea" : "Nueva tarea"}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4 mt-2">
          <div className="space-y-1.5">
            <Label htmlFor="task-name">Nombre</Label>
            <Input
              id="task-name"
              placeholder="ej. Lavar los platos"
              value={name}
              onChange={(e) => setName(e.target.value)}
              autoFocus
              className="rounded-xl"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="task-points">Puntos</Label>
            <Input
              id="task-points"
              type="number"
              min={1}
              max={100}
              value={points}
              onChange={(e) => setPoints(e.target.value)}
              className="rounded-xl"
            />
          </div>
          <Button
            type="submit"
            disabled={loading || !name.trim()}
            className="w-full rounded-xl"
          >
            {loading && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
            {isEdit ? "Guardar cambios" : "Crear tarea"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
