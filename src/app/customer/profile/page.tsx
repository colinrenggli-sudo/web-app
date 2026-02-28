"use client";

import { useState } from "react";
import { useSession, signOut } from "next-auth/react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { useTheme, Theme } from "@/hooks/use-theme";
import {
  Mail, Calendar, Target, LogOut, ChevronRight, Bell, HelpCircle,
  Shield, Edit2, Check, X, Sun, Moon, Monitor, Lock, Eye, EyeOff,
} from "lucide-react";
import { GOALS } from "@/lib/constants";

export default function ProfilePage() {
  const { data: session } = useSession();
  const userId = (session?.user as any)?.id;
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const { theme, setTheme } = useTheme();

  const [editingName, setEditingName] = useState(false);
  const [firstname, setFirstname] = useState("");
  const [surname, setSurname] = useState("");

  const [editingGoal, setEditingGoal] = useState(false);
  const [pendingGoal, setPendingGoal] = useState("");

  const [showPasswordSection, setShowPasswordSection] = useState(false);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showCurrentPw, setShowCurrentPw] = useState(false);
  const [showNewPw, setShowNewPw] = useState(false);
  const [showConfirmPw, setShowConfirmPw] = useState(false);
  const [pwLoading, setPwLoading] = useState(false);

  const { data, isLoading } = useQuery({
    queryKey: ["customer", userId],
    queryFn: async () => {
      const res = await fetch(`/api/customers/${userId}`);
      return res.json();
    },
    enabled: !!userId,
  });

  const updateMutation = useMutation({
    mutationFn: async (payload: any) => {
      const res = await fetch(`/api/customers/${userId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["customer", userId] });
      toast({ title: "Gespeichert", description: "Deine Änderungen wurden gespeichert." });
    },
    onError: () => {
      toast({ title: "Fehler", description: "Speichern fehlgeschlagen.", variant: "destructive" });
    },
  });

  const customer = data?.customer;

  function startEditName() {
    setFirstname(customer?.firstname || "");
    setSurname(customer?.surname || "");
    setEditingName(true);
  }

  function saveName() {
    updateMutation.mutate({ firstname, surname });
    setEditingName(false);
  }

  function startEditGoal() {
    setPendingGoal(customer?.goal || "none");
    setEditingGoal(true);
  }

  function saveGoal() {
    updateMutation.mutate({ goal: pendingGoal });
    setEditingGoal(false);
  }

  async function handlePasswordChange() {
    if (newPassword !== confirmPassword) {
      toast({ title: "Fehler", description: "Die Passwörter stimmen nicht überein.", variant: "destructive" });
      return;
    }
    if (newPassword.length < 8) {
      toast({ title: "Fehler", description: "Das neue Passwort muss mindestens 8 Zeichen haben.", variant: "destructive" });
      return;
    }
    setPwLoading(true);
    try {
      const res = await fetch("/api/users/me/password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      if (res.ok) {
        toast({ title: "Passwort geändert", description: "Dein Passwort wurde erfolgreich geändert." });
        setCurrentPassword("");
        setNewPassword("");
        setConfirmPassword("");
        setShowPasswordSection(false);
      } else {
        const d = await res.json();
        toast({ title: "Fehler", description: d.message || "Passwort konnte nicht geändert werden.", variant: "destructive" });
      }
    } catch {
      toast({ title: "Fehler", description: "Ein Fehler ist aufgetreten.", variant: "destructive" });
    } finally {
      setPwLoading(false);
    }
  }

  const THEME_OPTIONS: { value: Theme; label: string; icon: any }[] = [
    { value: "light", label: "Hell", icon: Sun },
    { value: "dark", label: "Dunkel", icon: Moon },
    { value: "system", label: "System", icon: Monitor },
  ];

  if (isLoading) {
    return (
      <div className="px-5 py-6 space-y-4 bg-background min-h-screen">
        <Skeleton className="h-8 w-32 rounded-xl" />
        <Skeleton className="h-40 w-full rounded-2xl" />
        <Skeleton className="h-24 w-full rounded-2xl" />
      </div>
    );
  }

  return (
    <div className="pb-24 bg-background min-h-screen">
      {/* Header */}
      <div className="px-5 pt-6 pb-6 text-center">
        <div className="mx-auto h-20 w-20 rounded-full bg-gradient-to-br from-brand-500 to-brand-700 flex items-center justify-center text-white text-2xl font-bold mb-3 shadow-lg shadow-brand-600/20">
          {customer?.firstname?.charAt(0)}{customer?.surname?.charAt(0)}
        </div>

        {editingName ? (
          <div className="space-y-2 max-w-xs mx-auto">
            <div className="grid grid-cols-2 gap-2">
              <Input
                value={firstname}
                onChange={(e) => setFirstname(e.target.value)}
                placeholder="Vorname"
                className="h-10 rounded-xl text-sm"
              />
              <Input
                value={surname}
                onChange={(e) => setSurname(e.target.value)}
                placeholder="Nachname"
                className="h-10 rounded-xl text-sm"
              />
            </div>
            <div className="flex gap-2 justify-center">
              <Button size="sm" onClick={saveName} className="rounded-lg bg-brand-600 hover:bg-brand-700 text-white h-8">
                <Check className="h-3.5 w-3.5 mr-1" /> Speichern
              </Button>
              <Button size="sm" variant="outline" onClick={() => setEditingName(false)} className="rounded-lg h-8">
                <X className="h-3.5 w-3.5" />
              </Button>
            </div>
          </div>
        ) : (
          <div>
            <div className="flex items-center justify-center gap-2">
              <h1 className="text-xl font-bold text-foreground">
                {customer?.firstname} {customer?.surname}
              </h1>
              <button onClick={startEditName} className="text-muted-foreground hover:text-foreground transition-colors">
                <Edit2 className="h-4 w-4" />
              </button>
            </div>
            <div className="flex items-center justify-center gap-1 text-sm text-muted-foreground mt-1">
              <Mail className="h-3 w-3" />
              {customer?.email}
            </div>
            {customer?.birthdate && (
              <div className="flex items-center justify-center gap-1 text-sm text-muted-foreground mt-1">
                <Calendar className="h-3 w-3" />
                {new Date(customer.birthdate).toLocaleDateString("de-DE")}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Training Goal */}
      <div className="px-5 mb-4">
        <Card className="border-0 shadow-sm rounded-2xl bg-white dark:bg-card">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 mb-3">
              <div className="h-8 w-8 rounded-lg bg-brand-50 dark:bg-brand-900/20 flex items-center justify-center">
                <Target className="h-4 w-4 text-brand-600 dark:text-brand-400" />
              </div>
              <Label className="font-semibold text-foreground">Trainingsziel</Label>
            </div>
            {editingGoal ? (
              <div className="space-y-2">
                <Select value={pendingGoal} onValueChange={setPendingGoal}>
                  <SelectTrigger className="rounded-xl h-11">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {GOALS.map((g) => (
                      <SelectItem key={g.value} value={g.value}>{g.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <div className="flex gap-2">
                  <Button onClick={saveGoal} className="flex-1 rounded-xl h-9 bg-brand-600 hover:bg-brand-700 text-white text-sm">
                    Speichern
                  </Button>
                  <Button variant="outline" onClick={() => setEditingGoal(false)} className="flex-1 rounded-xl h-9 text-sm">
                    Abbrechen
                  </Button>
                </div>
              </div>
            ) : (
              <div className="flex items-center justify-between">
                <span className="text-sm text-foreground">
                  {GOALS.find((g) => g.value === customer?.goal)?.label || "Kein Ziel"}
                </span>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={startEditGoal}
                  className="text-brand-600 dark:text-brand-400 hover:bg-brand-50 dark:hover:bg-brand-900/20 rounded-lg h-8 text-xs"
                >
                  <Edit2 className="h-3.5 w-3.5 mr-1" />
                  Ändern
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Appearance */}
      <div className="px-5 mb-4">
        <Card className="border-0 shadow-sm rounded-2xl bg-white dark:bg-card">
          <CardContent className="p-4">
            <Label className="font-semibold text-foreground mb-3 block">Darstellung</Label>
            <div className="flex gap-2">
              {THEME_OPTIONS.map((opt) => {
                const Icon = opt.icon;
                return (
                  <button
                    key={opt.value}
                    onClick={() => setTheme(opt.value)}
                    className={`flex-1 flex flex-col items-center gap-1.5 py-3 rounded-xl border-2 transition-all ${
                      theme === opt.value
                        ? "border-brand-600 bg-brand-50 dark:bg-brand-900/20 text-brand-600 dark:text-brand-400"
                        : "border-border text-muted-foreground hover:border-brand-300"
                    }`}
                  >
                    <Icon className="h-5 w-5" />
                    <span className="text-xs font-medium">{opt.label}</span>
                    {theme === opt.value && (
                      <div className="h-4 w-4 rounded-full bg-brand-600 flex items-center justify-center">
                        <Check className="h-2.5 w-2.5 text-white stroke-[3]" />
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Password Change */}
      <div className="px-5 mb-4">
        <Card className="border-0 shadow-sm rounded-2xl bg-white dark:bg-card overflow-hidden">
          <CardContent className="p-0">
            <button
              className="w-full flex items-center gap-3 p-4 hover:bg-muted/30 transition-colors"
              onClick={() => setShowPasswordSection(!showPasswordSection)}
            >
              <div className="h-8 w-8 rounded-lg bg-muted flex items-center justify-center">
                <Lock className="h-4 w-4 text-muted-foreground" />
              </div>
              <span className="flex-1 text-left text-sm font-medium text-foreground">Passwort ändern</span>
              <ChevronRight className={`h-4 w-4 text-muted-foreground transition-transform ${showPasswordSection ? "rotate-90" : ""}`} />
            </button>

            {showPasswordSection && (
              <div className="px-4 pb-4 border-t border-border/50 space-y-3 pt-3">
                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold text-muted-foreground">Aktuelles Passwort</Label>
                  <div className="relative">
                    <Input
                      type={showCurrentPw ? "text" : "password"}
                      value={currentPassword}
                      onChange={(e) => setCurrentPassword(e.target.value)}
                      className="h-10 rounded-xl pr-10 text-sm"
                      placeholder="••••••••"
                    />
                    <button type="button" onClick={() => setShowCurrentPw(!showCurrentPw)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground">
                      {showCurrentPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold text-muted-foreground">Neues Passwort</Label>
                  <div className="relative">
                    <Input
                      type={showNewPw ? "text" : "password"}
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      className="h-10 rounded-xl pr-10 text-sm"
                      placeholder="Mindestens 8 Zeichen"
                    />
                    <button type="button" onClick={() => setShowNewPw(!showNewPw)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground">
                      {showNewPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold text-muted-foreground">Passwort bestätigen</Label>
                  <div className="relative">
                    <Input
                      type={showConfirmPw ? "text" : "password"}
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      className={`h-10 rounded-xl pr-10 text-sm ${confirmPassword && newPassword !== confirmPassword ? "border-destructive" : ""}`}
                      placeholder="••••••••"
                    />
                    <button type="button" onClick={() => setShowConfirmPw(!showConfirmPw)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground">
                      {showConfirmPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                  {confirmPassword && newPassword !== confirmPassword && (
                    <p className="text-xs text-destructive">Passwörter stimmen nicht überein</p>
                  )}
                </div>
                <Button
                  onClick={handlePasswordChange}
                  disabled={pwLoading || !currentPassword || !newPassword || !confirmPassword}
                  className="w-full rounded-xl h-10 bg-brand-600 hover:bg-brand-700 text-white text-sm"
                >
                  {pwLoading ? "Wird geändert..." : "Passwort aktualisieren"}
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Settings Menu */}
      <div className="px-5 mb-4">
        <Card className="border-0 shadow-sm rounded-2xl bg-white dark:bg-card overflow-hidden">
          <CardContent className="p-0">
            {[
              { icon: Bell, label: "Benachrichtigungen", color: "text-blue-600", bg: "bg-blue-50 dark:bg-blue-900/20" },
              { icon: Shield, label: "Datenschutz", color: "text-green-600", bg: "bg-green-50 dark:bg-green-900/20" },
              { icon: HelpCircle, label: "Hilfe & Support", color: "text-orange-600", bg: "bg-orange-50 dark:bg-orange-900/20" },
            ].map((item, idx) => (
              <button
                key={item.label}
                className={`w-full flex items-center gap-3 p-4 hover:bg-muted/30 transition-colors ${idx > 0 ? "border-t border-border/50" : ""}`}
                onClick={() => toast({ title: "Demnächst verfügbar", description: `${item.label} wird bald hinzugefügt.` })}
              >
                <div className={`h-8 w-8 rounded-lg ${item.bg} flex items-center justify-center`}>
                  <item.icon className={`h-4 w-4 ${item.color}`} />
                </div>
                <span className="flex-1 text-left text-sm font-medium text-foreground">{item.label}</span>
                <ChevronRight className="h-4 w-4 text-muted-foreground" />
              </button>
            ))}
          </CardContent>
        </Card>
      </div>

      {/* Logout */}
      <div className="px-5">
        <Button
          variant="ghost"
          className="w-full rounded-2xl h-12 text-destructive hover:text-destructive hover:bg-destructive/5 font-semibold"
          onClick={() => signOut({ callbackUrl: "/login" })}
        >
          <LogOut className="h-4 w-4 mr-2" />
          Abmelden
        </Button>
      </div>
    </div>
  );
}
