"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Search, ChevronRight, Users } from "lucide-react";
import { getGoalLabel } from "@/lib/constants";

export default function TrainerDashboard() {
  const [searchTerm, setSearchTerm] = useState("");

  const { data, isLoading } = useQuery({
    queryKey: ["customers"],
    queryFn: async () => {
      const res = await fetch("/api/customers");
      return res.json();
    },
  });

  const customers = data?.customers || [];
  const filteredCustomers = customers.filter((c: any) => {
    const fullName = `${c.firstname} ${c.surname}`.toLowerCase();
    return fullName.includes(searchTerm.toLowerCase()) || c.email.toLowerCase().includes(searchTerm.toLowerCase());
  });

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-900 mb-1">Kunden</h1>
        <p className="text-sm text-muted-foreground flex items-center gap-1">
          <Users className="h-4 w-4" />
          {customers.length} Kunden registriert
        </p>
      </div>

      <div className="relative mb-4">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
        <Input
          placeholder="Kunde suchen..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="pl-9"
        />
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {[1, 2, 3, 4].map((i) => <Skeleton key={i} className="h-20 w-full rounded-lg" />)}
        </div>
      ) : filteredCustomers.length === 0 ? (
        <Card>
          <CardContent className="py-8 text-center text-muted-foreground">
            <p>{searchTerm ? "Kein Kunde gefunden." : "Noch keine Kunden registriert."}</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-2">
          {filteredCustomers.map((customer: any) => (
            <Link key={customer.user_id} href={`/trainer/customers/${customer.user_id}`}>
              <Card className="hover:bg-slate-50 transition-colors cursor-pointer">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="font-semibold text-slate-900">
                        {customer.firstname} {customer.surname}
                      </h3>
                      <p className="text-sm text-muted-foreground">{customer.email}</p>
                      {customer.goal && customer.goal !== "none" && (
                        <Badge variant="secondary" className="mt-1 text-xs">{getGoalLabel(customer.goal)}</Badge>
                      )}
                    </div>
                    <ChevronRight className="h-5 w-5 text-slate-400" />
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
