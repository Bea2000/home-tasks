"use client";

import { useEffect, useState, useCallback } from "react";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PageHeader } from "@/components/layout/PageHeader";
import { PointsChart } from "@/components/metrics/PointsChart";
import { StaleTasksList } from "@/components/metrics/StaleTasksList";
import { MetricsResult } from "@/types";
import { toISODateString, getMonthRange, formatPoints } from "@/lib/utils";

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
              <p className="text-2xl font-bold text-primary">
                {metrics?.total_points ?? 0}
              </p>
              <p className="text-xs text-muted-foreground mt-0.5">puntos totales</p>
            </div>
            <div className="bg-white rounded-2xl p-4 shadow-sm border border-border text-center">
              <p className="text-2xl font-bold text-primary">
                {metrics?.total_completions ?? 0}
              </p>
              <p className="text-xs text-muted-foreground mt-0.5">tareas completadas</p>
            </div>
          </div>

          {/* By member */}
          {metrics && metrics.by_member.length > 0 && (
            <div className="mb-5">
              <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide mb-3">
                Por participante
              </h2>
              <div className="bg-white rounded-2xl shadow-sm border border-border overflow-hidden">
                {metrics.by_member.map(({ member, count, points }, idx) => (
                  <div
                    key={member.id}
                    className={`flex items-center justify-between gap-3 px-4 py-3 ${
                      idx < metrics.by_member.length - 1
                        ? "border-b border-border"
                        : ""
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary font-semibold text-sm flex-shrink-0">
                        {member.name.charAt(0).toUpperCase()}
                      </div>
                      <span className="text-sm font-medium truncate">
                        {member.name}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 flex-shrink-0">
                      <span className="text-xs text-muted-foreground">
                        {count} {count === 1 ? "tarea" : "tareas"}
                      </span>
                      <span className="text-xs font-semibold text-primary bg-primary/10 px-2 py-0.5 rounded-full">
                        {formatPoints(points)}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Points chart */}
          {metrics && metrics.members.length > 0 && (
            <div className="mb-5">
              <PointsChart
                data={metrics.points_by_day}
                members={metrics.members}
              />
            </div>
          )}

          {/* Stale tasks */}
          <div>
            <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide mb-3">
              Última vez hechas
            </h2>
            <StaleTasksList items={metrics?.tasks_last_done ?? []} />
          </div>
        </>
      )}
    </>
  );
}
