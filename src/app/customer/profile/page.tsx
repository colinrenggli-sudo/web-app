"use client";

import { useSession, signOut } from "next-auth/react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Mail, Calendar, Target, LogOut, ChevronRight, Shield, Bell, HelpCircle } from "lucide-react";
import { GOALS } from "@/lib/constants";

export default function ProfilePage() {
  const { data: session } = useSession();
  const userId = (session?.user as any)?.id;
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ["customer", userId],
    queryFn: async () => {
      const res = await fetch(`/api/customers/${userId}`);
      return res.json();
    },
    enabled: !!userId,
  });

  const goalMutation = useMutation({
    mutationFn: async (goal: string) => {
      const res = await fetch(`/api/customers/${userId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ goal }),
      });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["customer", userId] });
    },
  });

  const customer = data?.customer;

  if (isLoading) {
    return (
      <div className="px-5 py-6 space-y-4">
        <Skeleton className="h-8 w-32 rounded-xl" />
        <Skeleton className="h-40 w-full rounded-2xl" />
        <Skeleton className="h-24 w-full rounded-2xl" />
      </div>
    );
  }

  return (
    <div className="pb-24">
      {/* Header */}
      <div className="px-5 pt-6 pb-6 text-center">
        <div className="mx-auto h-20 w-20 rounded-full bg-gradient-to-br from-violet-500 to-violet-600 flex items-center justify-center text-white text-2xl font-bold mb-3 shadow-lg shadow-violet-200">
          {customer?.firstname?.charAt(0)}{customer?.surname?.charAt(0)}
        </div>
        <h1 className="text-xl font-bold text-gray-900">
          {customer?.firstname} {customer?.surname}
        </h1>
        <div className="flex items-center justify-center gap-1 text-sm text-gray-400 mt-1">
          <Mail className="h-3 w-3" />
          {customer?.email}
        </div>
        {customer?.birthdate && (
          <div className="flex items-center justify-center gap-1 text-sm text-gray-400 mt-1">
            <Calendar className="h-3 w-3" />
            Geburtstag: {new Date(customer.birthdate).toLocaleDateString("de-DE")}
          </div>
        )}
      </div>

      {/* Training Goal */}
      <div className="px-5 mb-4 animate-fade-in-up">
        <Card className="border-0 shadow-sm rounded-2xl">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 mb-3">
              <div className="h-8 w-8 rounded-lg bg-violet-50 flex items-center justify-center">
                <Target className="h-4 w-4 text-violet-600" />
              </div>
              <Label className="font-semibold text-gray-900">Trainingsziel</Label>
            </div>
            <Select
              value={customer?.goal || "none"}
              onValueChange={(value) => goalMutation.mutate(value)}
              disabled={goalMutation.isPending}
            >
              <SelectTrigger className="rounded-xl border-gray-200 h-11">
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
      </div>

      {/* Settings Menu */}
      <div className="px-5 mb-4 animate-fade-in-up" style={{ animationDelay: "0.1s" }}>
        <Card className="border-0 shadow-sm rounded-2xl overflow-hidden">
          <CardContent className="p-0">
            {[
              { icon: Bell, label: "Benachrichtigungen", color: "text-blue-600", bg: "bg-blue-50" },
              { icon: Shield, label: "Datenschutz", color: "text-green-600", bg: "bg-green-50" },
              { icon: HelpCircle, label: "Hilfe & Support", color: "text-orange-600", bg: "bg-orange-50" },
            ].map((item, idx) => (
              <button
                key={item.label}
                className={`w-full flex items-center gap-3 p-4 hover:bg-gray-50 transition-colors ${idx > 0 ? "border-t border-gray-50" : ""
                  }`}
              >
                <div className={`h-8 w-8 rounded-lg ${item.bg} flex items-center justify-center`}>
                  <item.icon className={`h-4 w-4 ${item.color}`} />
                </div>
                <span className="flex-1 text-left text-sm font-medium text-gray-900">{item.label}</span>
                <ChevronRight className="h-4 w-4 text-gray-300" />
              </button>
            ))}
          </CardContent>
        </Card>
      </div>

      {/* Logout */}
      <div className="px-5 animate-fade-in-up" style={{ animationDelay: "0.15s" }}>
        <Button
          variant="ghost"
          className="w-full rounded-2xl h-12 text-red-500 hover:text-red-600 hover:bg-red-50 font-semibold"
          onClick={() => signOut({ callbackUrl: "/login" })}
        >
          <LogOut className="h-4 w-4 mr-2" />
          Abmelden
        </Button>
      </div>
    </div>
  );
}
