"use client";

import { useSession } from "next-auth/react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import {
  Play,
  Plus,
  ClipboardList,
  MapPin,
  Dumbbell,
  Trash2,
  Clock,
  ChevronRight,
} from "lucide-react";
import { useState } from "react";

function formatLastUsed(dateStr: string | null | undefined): string {
  if (!dateStr) return "Noch nicht benutzt";
  const date = new Date(dateStr);
  const now = new Date();
  const diffDays = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60 * 24));
  if (diffDays === 0) return "Heute";
  if (diffDays === 1) return "Gestern";
  if (diffDays < 7) return `Vor ${diffDays} Tagen`;
  if (diffDays < 30) return `Vor ${Math.floor(diffDays / 7)} Wochen`;
  return date.toLocaleDateString("de-DE", { day: "2-digit", month: "2-digit", year: "numeric" });
}

export default function PlansPage() {
  const { data: session } = useSession();
  const userId = (session?.user as any)?.id;
  const router = useRouter();
  const queryClient = useQueryClient();
  const [deleteTargetId, setDeleteTargetId] = useState<number | null>(null);

  const { data, isLoading } = useQuery({
    queryKey: ["workoutplans", userId],
    queryFn: async () => {
      const res = await fetch(`/api/workoutplans?user_id=${userId}`);
      return res.json();
    },
    enabled: !!userId,
  });

  const deleteMutation = useMutation({
    mutationFn: async (planId: number) => {
      const res = await fetch(`/api/workoutplans/${planId}`, { method: "DELETE" });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["workoutplans"] });
      setDeleteTargetId(null);
    },
  });

  const plans = data?.plans || [];
  const planToDelete = plans.find((p: any) => p.workoutplan_id === deleteTargetId);

  return (
    <div className="pb-28 min-h-screen bg-background">
      {/* Header */}
      <div className="px-5 pt-6 pb-4">
        <h1 className="text-2xl font-black text-foreground tracking-tight">Deine Pläne</h1>
        <p className="text-sm text-muted-foreground mt-0.5">
          {plans.length > 0 ? `${plans.length} Trainingspläne` : "Erstelle deinen ersten Plan"}
        </p>
      </div>

      {isLoading ? (
        <div className="px-5 space-y-3">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-28 w-full rounded-2xl" />
          ))}
        </div>
      ) : plans.length === 0 ? (
        <div className="px-5 py-12 text-center">
          <div className="h-20 w-20 rounded-3xl bg-brand-50 dark:bg-brand-900/20 flex items-center justify-center mx-auto mb-4">
            <ClipboardList className="h-10 w-10 text-brand-600 dark:text-brand-400" />
          </div>
          <h2 className="text-lg font-bold text-foreground mb-1">Noch keine Pläne</h2>
          <p className="text-sm text-muted-foreground mb-6">
            Erstelle deinen ersten Trainingsplan und starte durch!
          </p>
          <Link href="/customer/plans/new">
            <Button className="bg-brand-600 hover:bg-brand-700 text-white rounded-xl font-semibold px-6">
              <Plus className="h-4 w-4 mr-2" />
              Ersten Plan erstellen
            </Button>
          </Link>
        </div>
      ) : (
        <div className="px-5 space-y-3">
          {plans.map((plan: any) => (
            <Card
              key={plan.workoutplan_id}
              className="overflow-hidden border-0 shadow-sm bg-white dark:bg-card rounded-2xl hover:shadow-md transition-shadow"
            >
              <CardContent className="p-0">
                <div className="flex items-stretch">
                  {/* Main content - tappable area */}
                  <Link
                    href={`/customer/plans/${plan.workoutplan_id}`}
                    className="flex-1 p-4 hover:bg-muted/30 transition-colors"
                  >
                    <div className="flex items-start gap-3">
                      <div className="h-12 w-12 rounded-xl bg-brand-50 dark:bg-brand-900/20 flex items-center justify-center shrink-0">
                        <Dumbbell className="h-6 w-6 text-brand-600 dark:text-brand-400" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h3 className="font-bold text-foreground truncate">{plan.name}</h3>
                        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-1">
                          <span className="text-xs text-muted-foreground flex items-center gap-1">
                            <Dumbbell className="h-3 w-3" />
                            {plan.exercise_count} Übungen
                          </span>
                          {plan.location_name && (
                            <span className="text-xs text-muted-foreground flex items-center gap-1">
                              <MapPin className="h-3 w-3" />
                              {plan.location_name}
                            </span>
                          )}
                          <span className="text-xs text-muted-foreground flex items-center gap-1">
                            <Clock className="h-3 w-3" />
                            {formatLastUsed(plan.last_used)}
                          </span>
                        </div>
                      </div>
                      <ChevronRight className="h-4 w-4 text-muted-foreground shrink-0 mt-1" />
                    </div>
                  </Link>

                  {/* Right action buttons */}
                  <div className="flex flex-col border-l border-border/50">
                    <Link
                      href={`/customer/plans/${plan.workoutplan_id}/session`}
                      className="flex-1 flex items-center justify-center px-4 hover:bg-brand-50 dark:hover:bg-brand-900/20 transition-colors"
                    >
                      <Play className="h-5 w-5 text-brand-600 dark:text-brand-400" />
                    </Link>
                    <button
                      onClick={() => setDeleteTargetId(plan.workoutplan_id)}
                      className="flex-1 flex items-center justify-center px-4 border-t border-border/50 hover:bg-destructive/5 transition-colors"
                    >
                      <Trash2 className="h-4 w-4 text-muted-foreground hover:text-destructive transition-colors" />
                    </button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* FAB */}
      <Link
        href="/customer/plans/new"
        className="fixed bottom-24 right-5 h-14 w-14 rounded-2xl bg-brand-600 hover:bg-brand-700 shadow-lg shadow-brand-600/30 flex items-center justify-center transition-all active:scale-95"
      >
        <Plus className="h-6 w-6 text-white" />
      </Link>

      {/* Delete Confirmation Dialog */}
      <Dialog open={deleteTargetId !== null} onOpenChange={(open) => !open && setDeleteTargetId(null)}>
        <DialogContent className="rounded-2xl max-w-sm mx-auto">
          <DialogHeader>
            <DialogTitle>Plan löschen</DialogTitle>
          </DialogHeader>
          <p className="text-sm text-muted-foreground">
            Möchtest du <span className="font-semibold text-foreground">&quot;{planToDelete?.name}&quot;</span> wirklich löschen?
            Diese Aktion kann nicht rückgängig gemacht werden.
          </p>
          <div className="flex gap-3 mt-2">
            <Button
              variant="outline"
              className="flex-1 rounded-xl"
              onClick={() => setDeleteTargetId(null)}
            >
              Abbrechen
            </Button>
            <Button
              className="flex-1 rounded-xl bg-destructive hover:bg-destructive/90 text-destructive-foreground"
              disabled={deleteMutation.isPending}
              onClick={() => deleteTargetId && deleteMutation.mutate(deleteTargetId)}
            >
              {deleteMutation.isPending ? "Löscht..." : "Löschen"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
