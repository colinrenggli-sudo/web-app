"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useParams } from "next/navigation";
import Link from "next/link";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { ArrowLeft, Target, Mail, Calendar, Dumbbell, ChevronRight } from "lucide-react";
import { GOALS } from "@/lib/constants";

export default function CustomerDetailPage() {
  const { id } = useParams();
  const queryClient = useQueryClient();

  const { data: customerData, isLoading: customerLoading } = useQuery({
    queryKey: ["customer", id],
    queryFn: async () => {
      const res = await fetch(`/api/customers/${id}`);
      return res.json();
    },
  });

  const { data: plansData, isLoading: plansLoading } = useQuery({
    queryKey: ["workoutplans", id],
    queryFn: async () => {
      const res = await fetch(`/api/workoutplans?user_id=${id}`);
      return res.json();
    },
  });

  const goalMutation = useMutation({
    mutationFn: async (goal: string) => {
      const res = await fetch(`/api/customers/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ goal }),
      });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["customer", id] });
    },
  });

  const customer = customerData?.customer;
  const plans = plansData?.plans || [];

  if (customerLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-40 w-full rounded-lg" />
        <Skeleton className="h-24 w-full rounded-lg" />
      </div>
    );
  }

  if (!customer) {
    return (
      <div>
        <p className="text-center text-muted-foreground">Kunde nicht gefunden.</p>
        <Link href="/trainer/dashboard" className="mt-4 block text-center text-sm text-blue-600">
          Zurück zur Übersicht
        </Link>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-6 flex items-center gap-3">
        <Link href="/trainer/dashboard">
          <ArrowLeft className="h-5 w-5" />
        </Link>
        <h1 className="text-xl font-bold">
          {customer.firstname} {customer.surname}
        </h1>
      </div>

      {/* Customer info */}
      <Card className="mb-4">
        <CardContent className="p-4 space-y-2">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Mail className="h-4 w-4" />
            {customer.email}
          </div>
          {customer.birthdate && (
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Calendar className="h-4 w-4" />
              {new Date(customer.birthdate).toLocaleDateString("de-DE")}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Goal editor */}
      <Card className="mb-6">
        <CardContent className="p-4">
          <div className="flex items-center gap-2 mb-3">
            <Target className="h-4 w-4 text-slate-600" />
            <Label className="font-semibold">Trainingsziel</Label>
          </div>
          <Select
            value={customer.goal || "none"}
            onValueChange={(value) => goalMutation.mutate(value)}
            disabled={goalMutation.isPending}
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {GOALS.map((g) => (
                <SelectItem key={g.value} value={g.value}>
                  {g.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </CardContent>
      </Card>

      {/* Workout plans */}
      <h2 className="text-lg font-semibold text-slate-900 mb-3 flex items-center gap-2">
        <Dumbbell className="h-5 w-5" />
        Trainingspläne
      </h2>

      {plansLoading ? (
        <div className="space-y-2">
          {[1, 2].map((i) => <Skeleton key={i} className="h-20 w-full rounded-lg" />)}
        </div>
      ) : plans.length === 0 ? (
        <Card>
          <CardContent className="py-6 text-center text-muted-foreground">
            <p>Noch keine Trainingspläne vorhanden.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-2">
          {plans.map((plan: any) => (
            <Card key={plan.workoutplan_id}>
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-semibold text-slate-900">{plan.name}</h3>
                    <p className="text-sm text-muted-foreground">
                      {plan.exercise_count} Übungen{plan.location_name && ` · ${plan.location_name}`}
                    </p>
                    {plan.muscle_groups.length > 0 && (
                      <div className="mt-1 flex flex-wrap gap-1">
                        {plan.muscle_groups.slice(0, 3).map((m: string) => (
                          <Badge key={m} variant="outline" className="text-xs">{m}</Badge>
                        ))}
                        {plan.muscle_groups.length > 3 && (
                          <Badge variant="outline" className="text-xs">+{plan.muscle_groups.length - 3}</Badge>
                        )}
                      </div>
                    )}
                  </div>
                  <ChevronRight className="h-5 w-5 text-slate-400" />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
