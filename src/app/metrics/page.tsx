"use client";

import { useEffect, useState, useCallback } from "react";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PageHeader } from "@/components/layout/PageHeader";
import { PointsChart } from "@/components/metrics/PointsChart";
import { TaskFrequencyList } from "@/components/metrics/TaskFrequencyList";
import { MetricsResult } from "@/types";
import { toISODateString, getMonthRange } from "@/lib/utils";

function getDefaultRange() {
  const { from, to } = getMonthRange();
  return {
    from: toISODateString(from),
    to: toISODateString(to),
  };
}

export default function MetricsPage() {
  const defaults = getDefaultRange();
  const [from, setFrom] = useState(defaults.from);
  const [to, setTo] = useState(defaults.to);
  const [metrics, setMetrics] = useState<MetricsResult | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchMetrics = useCallback(async (f: string, t: string) => {
    setLoading(true);
    try {
      const res = await fetch(`/api/metrics?from=${f}&to=${t}`);
      setMetrics(await res.json());
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchMetrics(from, to);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  function handleApply() {
    fetchMetrics(from, to);
  }

  const totalPoints = metrics?.task_frequency.reduce(
    (sum, t) => sum + t.total_points,
    0
  ) ?? 0;

  return (
    <>
      <PageHeader title="Métricas" subtitle="Análisis de actividad del hogar" />

      {/* Date range picker */}
      <div className="bg-white rounded-2xl p-4 shadow-sm border border-border mb-5">
        <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-3">
          Rango de fechas
        </p>
        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1">
            <Label htmlFor="from" className="text-xs">Desde</Label>
            <Input
              id="from"
              type="date"
              value={from}
              onChange={(e) => setFrom(e.target.value)}
              className="rounded-xl text-sm"
            />
          </div>
          <div className="space-y-1">
            <Label htmlFor="to" className="text-xs">Hasta</Label>
            <Input
              id="to"
              type="date"
              value={to}
              onChange={(e) => setTo(e.target.value)}
              className="rounded-xl text-sm"
            />
          </div>
        </div>
        <Button
          onClick={handleApply}
          disabled={loading}
          className="w-full rounded-xl mt-3"
          size="sm"
        >
          {loading && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
          Aplicar
        </Button>
      </div>

      {loading ? (
        <div className="flex justify-center py-16">
          <Loader2 className="w-6 h-6 animate-spin text-primary" />
        </div>
      ) : (
        <>
          {/* Summary */}
          <div className="grid grid-cols-2 gap-3 mb-5">
            <div className="bg-white rounded-2xl p-4 shadow-sm border border-border text-center">
              <p className="text-2xl font-bold text-primary">{totalPoints}</p>
              <p className="text-xs text-muted-foreground mt-0.5">puntos totales</p>
            </div>
            <div className="bg-white rounded-2xl p-4 shadow-sm border border-border text-center">
              <p className="text-2xl font-bold text-primary">
                {metrics?.task_frequency.reduce((s, t) => s + t.count, 0) ?? 0}
              </p>
              <p className="text-xs text-muted-foreground mt-0.5">tareas completadas</p>
            </div>
          </div>

          {/* Points chart */}
          {metrics && metrics.members.length > 0 && (
            <div className="mb-5">
              <PointsChart
                data={metrics.points_by_day}
                members={metrics.members}
              />
            </div>
          )}

          {/* Task frequency */}
          <div>
            <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide mb-3">
              Frecuencia de tareas
            </h2>
            <TaskFrequencyList items={metrics?.task_frequency ?? []} />
          </div>
        </>
      )}
    </>
  );
}
