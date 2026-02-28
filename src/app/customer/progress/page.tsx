"use client";

import { useState } from "react";
import { useSession } from "next-auth/react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Trophy, TrendingDown, TrendingUp, Ruler, Scale, ChevronLeft, ChevronRight,
  Dumbbell, Star, Activity, Plus, Trash2,
} from "lucide-react";

const MONTH_NAMES = ["Januar", "Februar", "März", "April", "Mai", "Juni", "Juli", "August", "September", "Oktober", "November", "Dezember"];

// Simple SVG line chart component
function LineChart({ data, color, height = 80, unit }: { data: { label: string; value: number }[]; color: string; height?: number; unit?: string }) {
  if (data.length < 2) return null;
  const values = data.map((d) => d.value);
  const min = Math.min(...values) * 0.95;
  const max = Math.max(...values) * 1.05;
  const range = max - min || 1;
  const width = 280;
  const padding = 12;

  const points = data.map((d, i) => ({
    x: padding + (i / (data.length - 1)) * (width - padding * 2),
    y: padding + (1 - (d.value - min) / range) * (height - padding * 2),
  }));

  const pathD = points.map((p, i) => `${i === 0 ? "M" : "L"} ${p.x} ${p.y}`).join(" ");
  const areaD = `${pathD} L ${points[points.length - 1].x} ${height - padding} L ${points[0].x} ${height - padding} Z`;

  return (
    <svg viewBox={`0 0 ${width} ${height}`} className="w-full" preserveAspectRatio="none">
      <defs>
        <linearGradient id={`grad-${color.replace("#", "")}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.2" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={areaD} fill={`url(#grad-${color.replace("#", "")})`} />
      <path d={pathD} fill="none" stroke={color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
      {points.map((p, i) => (
        <circle key={i} cx={p.x} cy={p.y} r={i === points.length - 1 ? 4 : 2.5} fill={color} />
      ))}
      {/* Last value label */}
      <text x={points[points.length - 1].x} y={Math.max(padding, points[points.length - 1].y - 8)} textAnchor="middle" fill={color} fontSize="11" fontWeight="bold">
        {data[data.length - 1].value}{unit || ""}
      </text>
    </svg>
  );
}

// Bar chart for weekly volume
function BarChart({ data, color, height = 100 }: { data: { label: string; value: number }[]; color: string; height?: number }) {
  const maxVal = Math.max(...data.map((d) => d.value), 1);
  const barWidth = 24;
  const gap = 8;
  const width = data.length * (barWidth + gap);

  return (
    <svg viewBox={`0 0 ${width} ${height + 20}`} className="w-full">
      {data.map((d, i) => {
        const barH = Math.max(2, (d.value / maxVal) * height);
        return (
          <g key={i}>
            <rect
              x={i * (barWidth + gap)}
              y={height - barH}
              width={barWidth}
              height={barH}
              rx="4"
              fill={i === data.length - 1 ? color : `${color}66`}
            />
            <text
              x={i * (barWidth + gap) + barWidth / 2}
              y={height + 14}
              textAnchor="middle"
              fill="#9CA3AF"
              fontSize="11"
            >
              {d.label}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

type Timeframe = "4w" | "3m" | "all";

function filterByTimeframe(entries: any[], timeframe: Timeframe) {
  if (timeframe === "all") return entries;
  const now = new Date();
  const cutoff = new Date(now);
  if (timeframe === "4w") cutoff.setDate(now.getDate() - 28);
  if (timeframe === "3m") cutoff.setMonth(now.getMonth() - 3);
  return entries.filter((e: any) => new Date(e.date) >= cutoff);
}

export default function ProgressPage() {
  const { data: session } = useSession();
  const userId = (session?.user as any)?.id;
  const queryClient = useQueryClient();

  const [selectedExercise, setSelectedExercise] = useState<string>("all");
  const [strengthTimeframe, setStrengthTimeframe] = useState<Timeframe>("4w");
  const [calendarMonth, setCalendarMonth] = useState(new Date().getMonth());
  const [calendarYear, setCalendarYear] = useState(new Date().getFullYear());
  const [showAddMeasurement, setShowAddMeasurement] = useState(false);
  const [newMeasType, setNewMeasType] = useState("weight");
  const [newMeasValue, setNewMeasValue] = useState("");
  const [newMeasDate, setNewMeasDate] = useState(new Date().toISOString().split("T")[0]);
  const [activeTab, setActiveTab] = useState<"overview" | "strength" | "body">("overview");

  const { data, isLoading, refetch } = useQuery({
    queryKey: ["progress", userId],
    queryFn: async () => {
      const res = await fetch(`/api/progress?user_id=${userId}`);
      return res.json();
    },
    enabled: !!userId,
  });

  const deleteMeasMutation = useMutation({
    mutationFn: async (measId: number) => {
      const res = await fetch(`/api/measurements/${measId}`, { method: "DELETE" });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["progress", userId] });
    },
  });

  const stats = data?.stats;
  const recentWorkouts = data?.recentWorkouts || [];
  const exerciseProgress = data?.exerciseProgress || {};
  const personalRecords = data?.personalRecords || [];
  const bodyMeasurements = data?.bodyMeasurements || {};
  const weeklyVolume = data?.weeklyVolume || [];

  // Calendar
  const daysInMonth = new Date(calendarYear, calendarMonth + 1, 0).getDate();
  const firstDayOfWeek = (new Date(calendarYear, calendarMonth, 1).getDay() + 6) % 7;
  const calendarDays: (number | null)[] = [];
  for (let i = 0; i < firstDayOfWeek; i++) calendarDays.push(null);
  for (let d = 1; d <= daysInMonth; d++) calendarDays.push(d);

  const trainingDays = new Set(
    recentWorkouts
      .filter((w: any) => {
        const d = new Date(w.completed_at);
        return d.getMonth() === calendarMonth && d.getFullYear() === calendarYear;
      })
      .map((w: any) => new Date(w.completed_at).getDate())
  );

  const now = new Date();
  const isCurrentMonth = calendarMonth === now.getMonth() && calendarYear === now.getFullYear();

  const measurementLabels: Record<string, { name: string; unit: string; icon: any; color: string }> = {
    weight: { name: "Körpergewicht", unit: "kg", icon: Scale, color: "#7C3AED" },
    bodyFat: { name: "Körperfett", unit: "%", icon: TrendingDown, color: "#16A34A" },
    waist: { name: "Bauchumfang", unit: "cm", icon: Ruler, color: "#2563EB" },
    chest: { name: "Brustumfang", unit: "cm", icon: Activity, color: "#DC2626" },
    arm: { name: "Armumfang", unit: "cm", icon: Dumbbell, color: "#EA580C" },
    thigh: { name: "Oberschenkel", unit: "cm", icon: Ruler, color: "#0891B2" },
    hip: { name: "Hüftumfang", unit: "cm", icon: Ruler, color: "#9333EA" },
  };

  const handleAddMeasurement = async () => {
    if (!newMeasValue) return;
    await fetch("/api/measurements", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        type: newMeasType,
        value: parseFloat(newMeasValue),
        date: newMeasDate,
      }),
    });
    setShowAddMeasurement(false);
    setNewMeasValue("");
    setNewMeasDate(new Date().toISOString().split("T")[0]);
    refetch();
  };

  return (
    <div className="pb-24 bg-background min-h-screen">
      {/* Header */}
      <div className="px-5 pt-6 pb-2">
        <h2 className="text-2xl font-black text-foreground tracking-tight">Fortschritt</h2>
      </div>

      {isLoading ? (
        <div className="px-5 py-4 space-y-4">
          <div className="grid grid-cols-2 gap-3">
            {[1, 2, 3, 4].map((i) => <Skeleton key={i} className="h-28 rounded-2xl" />)}
          </div>
          <Skeleton className="h-64 rounded-2xl" />
        </div>
      ) : !stats ? (
        <div className="px-5 py-8">
          <Card className="border-0 shadow-sm rounded-2xl bg-white dark:bg-card">
            <CardContent className="py-10 text-center">
              <Trophy className="mx-auto mb-3 h-10 w-10 text-muted-foreground/30" />
              <p className="font-medium text-muted-foreground">Noch keine Workouts absolviert.</p>
              <p className="text-sm text-muted-foreground/70 mt-1">Starte dein erstes Training!</p>
            </CardContent>
          </Card>
        </div>
      ) : (
        <>
          {/* Tabs */}
          <div className="px-5 mb-4">
            <div className="flex bg-muted rounded-xl p-1">
              {[
                { key: "overview", label: "Übersicht" },
                { key: "strength", label: "Kraft" },
                { key: "body", label: "Körper" },
              ].map((tab) => (
                <button
                  key={tab.key}
                  onClick={() => setActiveTab(tab.key as any)}
                  className={`flex-1 py-2 rounded-lg text-sm font-medium transition-all ${
                    activeTab === tab.key
                      ? "bg-background text-foreground shadow-sm"
                      : "text-muted-foreground"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {activeTab === "overview" && (
            <>
              {/* Stats Summary */}
              <div className="px-5 py-2">
                <div className="grid grid-cols-3 gap-3 mb-4">
                  <Card className="border-0 shadow-sm rounded-2xl bg-white dark:bg-card">
                    <CardContent className="p-3 text-center">
                      <p className="text-2xl font-black text-brand-600 dark:text-brand-400">{stats.streak}</p>
                      <p className="text-[10px] text-muted-foreground font-medium">Tage Streak</p>
                    </CardContent>
                  </Card>
                  <Card className="border-0 shadow-sm rounded-2xl bg-white dark:bg-card">
                    <CardContent className="p-3 text-center">
                      <p className="text-2xl font-black text-foreground">{stats.totalWorkouts}</p>
                      <p className="text-[10px] text-muted-foreground font-medium">Trainings</p>
                    </CardContent>
                  </Card>
                  <Card className="border-0 shadow-sm rounded-2xl bg-white dark:bg-card">
                    <CardContent className="p-3 text-center">
                      <p className="text-2xl font-black text-foreground">{Math.round((stats.totalDurationMin || 0) / 60)}h</p>
                      <p className="text-[10px] text-muted-foreground font-medium">Trainiert</p>
                    </CardContent>
                  </Card>
                </div>
              </div>

              {/* Weekly Volume Chart */}
              {weeklyVolume.some((w: any) => w.volume > 0) && (
                <div className="px-5 py-3">
                  <h3 className="font-bold text-foreground mb-2 text-sm">Wöchentliches Volumen</h3>
                  <Card className="border-0 shadow-sm rounded-2xl bg-white dark:bg-card">
                    <CardContent className="p-4">
                      <BarChart
                        data={weeklyVolume.map((w: any) => ({ label: w.week, value: w.volume }))}
                        color="#7C3AED"
                      />
                    </CardContent>
                  </Card>
                </div>
              )}

              {/* Calendar */}
              <div className="px-5 py-3">
                <div className="flex items-center justify-between mb-3">
                  <button
                    onClick={() => {
                      if (calendarMonth === 0) { setCalendarMonth(11); setCalendarYear(calendarYear - 1); }
                      else setCalendarMonth(calendarMonth - 1);
                    }}
                    className="h-8 w-8 rounded-full bg-muted flex items-center justify-center"
                  >
                    <ChevronLeft className="h-4 w-4 text-muted-foreground" />
                  </button>
                  <div className="text-center">
                    <h3 className="font-bold text-foreground">{MONTH_NAMES[calendarMonth]} {calendarYear}</h3>
                    <p className="text-xs text-muted-foreground">Trainingstage</p>
                  </div>
                  <button
                    onClick={() => {
                      if (calendarMonth === 11) { setCalendarMonth(0); setCalendarYear(calendarYear + 1); }
                      else setCalendarMonth(calendarMonth + 1);
                    }}
                    className="h-8 w-8 rounded-full bg-muted flex items-center justify-center"
                  >
                    <ChevronRight className="h-4 w-4 text-muted-foreground" />
                  </button>
                </div>

                <div className="grid grid-cols-7 gap-1">
                  {["Mo", "Di", "Mi", "Do", "Fr", "Sa", "So"].map((d) => (
                    <div key={d} className="text-center text-[10px] font-medium text-muted-foreground py-1">{d}</div>
                  ))}
                  {calendarDays.map((day, i) => (
                    <div key={i} className="flex justify-center">
                      {day ? (
                        <div
                          className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-medium transition-all ${
                            trainingDays.has(day)
                              ? "bg-brand-600 text-white shadow-sm"
                              : isCurrentMonth && day === now.getDate()
                                ? "bg-brand-50 dark:bg-brand-900/30 text-brand-600 dark:text-brand-400 ring-2 ring-brand-600 dark:ring-brand-400 ring-offset-1"
                                : "text-foreground hover:bg-muted"
                          }`}
                        >
                          {day}
                        </div>
                      ) : (
                        <div className="w-8 h-8" />
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* Personal Records */}
              {personalRecords.length > 0 && (
                <div className="px-5 py-3">
                  <h3 className="font-bold text-foreground mb-2 text-sm">Personal Records</h3>
                  <div className="space-y-2">
                    {personalRecords.slice(0, 5).map((pr: any) => (
                      <Card key={pr.exerciseId} className="border-0 shadow-sm rounded-2xl bg-white dark:bg-card">
                        <CardContent className="p-3 flex items-center gap-3">
                          <div className="h-9 w-9 rounded-lg bg-yellow-50 dark:bg-yellow-900/20 flex items-center justify-center">
                            <Star className="h-4 w-4 text-yellow-500" />
                          </div>
                          <div className="flex-1">
                            <p className="text-sm font-semibold text-foreground">{pr.name}</p>
                            <p className="text-xs text-muted-foreground">
                              {pr.weight}kg × {pr.reps} → Est. 1RM: {pr.estimated1RM}kg
                            </p>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                </div>
              )}

              {/* Recent Workouts */}
              {recentWorkouts.length > 0 && (
                <div className="px-5 py-3">
                  <h3 className="font-bold text-foreground mb-3 text-sm">Letzte Workouts</h3>
                  <div className="space-y-2">
                    {recentWorkouts.slice(0, 5).map((w: any) => (
                      <Card key={w.id} className="border-0 shadow-sm rounded-2xl bg-white dark:bg-card">
                        <CardContent className="p-3">
                          <div className="flex items-center justify-between">
                            <div>
                              <h4 className="font-semibold text-foreground text-sm">{w.plan_name}</h4>
                              <p className="text-xs text-muted-foreground mt-0.5">
                                {new Date(w.completed_at).toLocaleDateString("de-DE", {
                                  day: "2-digit", month: "2-digit", year: "numeric",
                                })}
                              </p>
                            </div>
                            <div className="text-right">
                              <p className="text-sm font-semibold text-brand-600 dark:text-brand-400">{w.exercise_count} Übungen</p>
                              {w.duration_min && <p className="text-xs text-muted-foreground">{w.duration_min} Min</p>}
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}

          {activeTab === "strength" && (
            <div className="px-5">
              {/* Timeframe filter */}
              <div className="flex gap-2 mb-4">
                {([
                  { value: "4w", label: "4 Wochen" },
                  { value: "3m", label: "3 Monate" },
                  { value: "all", label: "Alle" },
                ] as { value: Timeframe; label: string }[]).map((opt) => (
                  <button
                    key={opt.value}
                    onClick={() => setStrengthTimeframe(opt.value)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all border ${
                      strengthTimeframe === opt.value
                        ? "bg-brand-600 text-white border-brand-600"
                        : "border-border text-muted-foreground hover:border-brand-300"
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>

              {/* Exercise selector */}
              <div className="mb-4">
                <Select value={selectedExercise} onValueChange={setSelectedExercise}>
                  <SelectTrigger className="rounded-xl h-11">
                    <SelectValue placeholder="Übung wählen" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Alle Übungen</SelectItem>
                    {Object.entries(exerciseProgress).map(([key, ex]: [string, any]) => (
                      <SelectItem key={key} value={key}>{ex.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* 1RM Charts */}
              {Object.entries(exerciseProgress)
                .filter(([key]) => selectedExercise === "all" || key === selectedExercise)
                .map(([key, ex]: [string, any]) => {
                  const filtered = filterByTimeframe(ex.entries, strengthTimeframe);
                  if (filtered.length < 2) return null;
                  return (
                    <Card key={key} className="border-0 shadow-sm rounded-2xl mb-3 bg-white dark:bg-card">
                      <CardContent className="p-4">
                        <div className="flex items-center justify-between mb-2">
                          <h4 className="font-semibold text-sm text-foreground">{ex.name}</h4>
                          <span className="text-xs text-brand-600 dark:text-brand-400 font-bold">
                            Est. 1RM: {filtered[filtered.length - 1].estimated1RM}kg
                          </span>
                        </div>
                        <LineChart
                          data={filtered.map((e: any) => ({
                            label: new Date(e.date).toLocaleDateString("de-DE", { day: "2-digit", month: "2-digit" }),
                            value: e.estimated1RM,
                          }))}
                          color="#7C3AED"
                          unit="kg"
                        />
                      </CardContent>
                    </Card>
                  );
                })}

              {Object.keys(exerciseProgress).length === 0 && (
                <Card className="border-0 shadow-sm rounded-2xl bg-white dark:bg-card">
                  <CardContent className="py-8 text-center">
                    <Dumbbell className="mx-auto mb-2 h-8 w-8 text-muted-foreground/30" />
                    <p className="text-sm text-muted-foreground">Noch keine Kraftdaten vorhanden.</p>
                  </CardContent>
                </Card>
              )}
            </div>
          )}

          {activeTab === "body" && (
            <div className="px-5">
              {/* Add measurement button */}
              <button
                onClick={() => setShowAddMeasurement(true)}
                className="w-full mb-4 py-3 rounded-2xl border-2 border-dashed border-brand-200 dark:border-brand-700 text-brand-600 dark:text-brand-400 font-semibold text-sm flex items-center justify-center gap-2 hover:bg-brand-50 dark:hover:bg-brand-900/20 transition-colors"
              >
                <Plus className="h-4 w-4" />
                Neue Messung erfassen
              </button>

              {/* Body measurement cards */}
              {Object.entries(measurementLabels).map(([type, meta]) => {
                const entries = bodyMeasurements[type];
                if (!entries || entries.length === 0) return null;
                const latest = entries[0];
                const prev = entries.length > 1 ? entries[1] : null;
                const trend = prev ? latest.value - prev.value : null;
                const Icon = meta.icon;

                const chartData = [...entries].reverse().map((e: any) => ({
                  label: new Date(e.date).toLocaleDateString("de-DE", { day: "2-digit", month: "2-digit" }),
                  value: e.value,
                }));

                return (
                  <Card key={type} className="border-0 shadow-sm rounded-2xl mb-3 bg-white dark:bg-card">
                    <CardContent className="p-4">
                      <div className="flex items-center gap-2 mb-2">
                        <div className="h-8 w-8 rounded-lg flex items-center justify-center shrink-0" style={{ backgroundColor: `${meta.color}15` }}>
                          <Icon className="h-4 w-4" style={{ color: meta.color }} />
                        </div>
                        <div className="flex-1">
                          <span className="text-xs font-medium text-muted-foreground">{meta.name}</span>
                          <div className="flex items-center gap-2">
                            <span className="text-lg font-black text-foreground">{latest.value}</span>
                            <span className="text-xs text-muted-foreground">{meta.unit}</span>
                            {trend !== null && (
                              <span className={`text-xs font-bold ${trend < 0 ? "text-green-600" : trend > 0 ? "text-destructive" : "text-muted-foreground"}`}>
                                {trend > 0 ? "+" : ""}{trend.toFixed(1)}{meta.unit}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                      {chartData.length >= 2 && (
                        <LineChart data={chartData} color={meta.color} height={70} unit={meta.unit} />
                      )}

                      {/* Recent entries with delete */}
                      <div className="mt-3 border-t border-border/50 pt-2 space-y-1">
                        {entries.slice(0, 3).map((entry: any) => (
                          <div key={entry.id} className="flex items-center justify-between">
                            <span className="text-xs text-muted-foreground">
                              {new Date(entry.date).toLocaleDateString("de-DE", { day: "2-digit", month: "2-digit", year: "2-digit" })}
                            </span>
                            <div className="flex items-center gap-2">
                              <span className="text-xs font-semibold text-foreground">{entry.value} {meta.unit}</span>
                              <button
                                onClick={() => entry.id && deleteMeasMutation.mutate(entry.id)}
                                className="h-5 w-5 rounded flex items-center justify-center text-muted-foreground hover:text-destructive hover:bg-destructive/5 transition-colors"
                              >
                                <Trash2 className="h-3 w-3" />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                );
              })}

              {Object.keys(bodyMeasurements).length === 0 && (
                <Card className="border-0 shadow-sm rounded-2xl bg-white dark:bg-card">
                  <CardContent className="py-8 text-center">
                    <Scale className="mx-auto mb-2 h-8 w-8 text-muted-foreground/30" />
                    <p className="text-sm text-muted-foreground">Noch keine Messungen erfasst.</p>
                  </CardContent>
                </Card>
              )}
            </div>
          )}
        </>
      )}

      {/* Add Measurement Dialog */}
      <Dialog open={showAddMeasurement} onOpenChange={setShowAddMeasurement}>
        <DialogContent className="rounded-2xl max-w-sm mx-auto">
          <DialogHeader>
            <DialogTitle>Neue Messung</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label className="text-sm font-medium text-foreground mb-1.5 block">Typ</Label>
              <Select value={newMeasType} onValueChange={setNewMeasType}>
                <SelectTrigger className="rounded-xl">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(measurementLabels).map(([key, meta]) => (
                    <SelectItem key={key} value={key}>{meta.name} ({meta.unit})</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label className="text-sm font-medium text-foreground mb-1.5 block">
                Wert ({measurementLabels[newMeasType]?.unit})
              </Label>
              <input
                type="number"
                inputMode="decimal"
                value={newMeasValue}
                onChange={(e) => setNewMeasValue(e.target.value)}
                placeholder="z.B. 78.5"
                className="w-full h-12 px-4 rounded-xl border border-input bg-background text-lg font-semibold text-foreground focus:ring-2 focus:ring-brand-300 focus:border-transparent"
              />
            </div>
            <div>
              <Label className="text-sm font-medium text-foreground mb-1.5 block">Datum</Label>
              <Input
                type="date"
                value={newMeasDate}
                onChange={(e) => setNewMeasDate(e.target.value)}
                className="h-11 rounded-xl"
              />
            </div>
            <Button
              onClick={handleAddMeasurement}
              disabled={!newMeasValue}
              className="w-full bg-brand-600 hover:bg-brand-700 text-white rounded-xl h-12 font-semibold"
            >
              Speichern
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
