"use client";

import { useEffect, useState } from "react";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/layout/PageHeader";
import { TaskCard } from "@/components/tasks/TaskCard";
import { TaskForm } from "@/components/tasks/TaskForm";
import { Task, Member } from "@/types";

export default function TasksPage() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [members, setMembers] = useState<Member[]>([]);
  const [addOpen, setAddOpen] = useState(false);
  const [loading, setLoading] = useState(true);

  async function fetchData() {
    const [tasksRes, membersRes] = await Promise.all([
      fetch("/api/tasks"),
      fetch("/api/members"),
    ]);
    setTasks(await tasksRes.json());
    setMembers(await membersRes.json());
    setLoading(false);
  }

  useEffect(() => { fetchData(); }, []);

  return (
    <>
      <PageHeader
        title="Tareas"
        subtitle={`${tasks.length} tarea${tasks.length !== 1 ? "s" : ""} configurada${tasks.length !== 1 ? "s" : ""}`}
        action={
          <Button onClick={() => setAddOpen(true)} size="sm" className="rounded-xl gap-1.5">
            <Plus className="w-4 h-4" /> Nueva
          </Button>
        }
      />

      {loading ? (
        <div className="space-y-3">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-16 bg-white rounded-2xl animate-pulse border border-border" />
          ))}
        </div>
      ) : tasks.length === 0 ? (
        <div className="bg-white rounded-2xl p-10 shadow-sm border border-border text-center">
          <p className="text-3xl mb-3">🧹</p>
          <p className="text-sm font-medium text-muted-foreground">
            No hay tareas aún. ¡Creá la primera!
          </p>
          <Button onClick={() => setAddOpen(true)} className="mt-4 rounded-xl">
            Crear tarea
          </Button>
        </div>
      ) : (
        <div className="space-y-3">
          {tasks.map((task) => (
            <TaskCard
              key={task.id}
              task={task}
              members={members}
            />
          ))}
        </div>
      )}

      <TaskForm
        open={addOpen}
        onClose={() => setAddOpen(false)}
        onSuccess={fetchData}
      />
    </>
  );
}
