"use client";

import { useEffect, useState, useCallback } from "react";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/layout/PageHeader";
import { CompletionItem } from "@/components/history/CompletionItem";
import { TaskCompletion } from "@/types";

const PAGE_SIZE = 15;

export default function HistoryPage() {
  const [completions, setCompletions] = useState<TaskCompletion[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [hasMore, setHasMore] = useState(true);

  const fetchPage = useCallback(async (offset: number, replace = false) => {
    if (offset === 0) setLoading(true); else setLoadingMore(true);
    try {
      const res = await fetch(
        `/api/completions?limit=${PAGE_SIZE}&offset=${offset}`
      );
      const data: TaskCompletion[] = await res.json();
      if (replace) {
        setCompletions(data);
      } else {
        setCompletions((prev) => [...prev, ...data]);
      }
      setHasMore(data.length === PAGE_SIZE);
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  }, []);

  useEffect(() => { fetchPage(0, true); }, [fetchPage]);

  function handleLoadMore() {
    fetchPage(completions.length);
  }

  function handleUpdated(updated: TaskCompletion) {
    setCompletions((prev) =>
      [...prev.map((c) => (c.id === updated.id ? updated : c))].sort(
        (a, b) =>
          new Date(b.completed_at).getTime() -
          new Date(a.completed_at).getTime()
      )
    );
  }

  function handleDeleted(id: string) {
    setCompletions((prev) => prev.filter((c) => c.id !== id));
  }

  return (
    <>
      <PageHeader title="Historial" subtitle="Todas las tareas completadas" />

      {loading ? (
        <div className="flex justify-center py-16">
          <Loader2 className="w-6 h-6 animate-spin text-primary" />
        </div>
      ) : completions.length === 0 ? (
        <div className="bg-white rounded-2xl p-10 shadow-sm border border-border text-center">
          <p className="text-3xl mb-3">📋</p>
          <p className="text-sm font-medium text-muted-foreground">
            No hay acciones registradas aún.
          </p>
        </div>
      ) : (
        <>
          <div className="bg-white rounded-2xl shadow-sm border border-border overflow-hidden divide-y divide-border">
            {completions.map((completion) => (
              <CompletionItem
                key={completion.id}
                completion={completion}
                showDate
                editable
                onUpdated={handleUpdated}
                onDeleted={handleDeleted}
              />
            ))}
          </div>

          {hasMore && (
            <div className="mt-4 flex justify-center">
              <Button
                variant="outline"
                onClick={handleLoadMore}
                disabled={loadingMore}
                className="rounded-xl"
              >
                {loadingMore ? (
                  <Loader2 className="w-4 h-4 animate-spin mr-2" />
                ) : null}
                Cargar más
              </Button>
            </div>
          )}
        </>
      )}
    </>
  );
}
