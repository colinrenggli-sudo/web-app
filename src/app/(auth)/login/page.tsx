"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import Link from "next/link";
import { Eye, EyeOff, Dumbbell } from "lucide-react";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [shake, setShake] = useState(false);
  const router = useRouter();

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    const result = await signIn("credentials", { email, password, redirect: false });
    if (result?.error) {
      setError("E-Mail oder Passwort ist falsch.");
      setLoading(false);
      setShake(true);
      setTimeout(() => setShake(false), 500);
      return;
    }
    router.push("/");
    router.refresh();
  }

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-b from-brand-600 to-brand-800">
      <div className="flex flex-col items-center pt-16 pb-8 px-5">
        <div className="h-16 w-16 rounded-2xl bg-white/20 backdrop-blur flex items-center justify-center mb-4">
          <Dumbbell className="h-8 w-8 text-white" />
        </div>
        <h1 className="text-3xl font-black text-white tracking-tight">GymLink</h1>
        <p className="text-white/70 text-sm mt-1">Dein persönlicher Trainingsbegleiter</p>
      </div>

      <div className="flex-1 bg-background rounded-t-3xl px-5 pt-8 pb-8 max-w-md w-full mx-auto">
        <h2 className="text-xl font-bold text-foreground mb-1">Willkommen zurück</h2>
        <p className="text-sm text-muted-foreground mb-6">Melde dich an, um fortzufahren</p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="email" className="text-sm font-semibold">E-Mail</Label>
            <Input
              id="email"
              type="email"
              autoComplete="email"
              placeholder="max@beispiel.ch"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className={`h-12 rounded-xl ${shake ? "animate-shake border-destructive" : ""}`}
              required
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="password" className="text-sm font-semibold">Passwort</Label>
            <div className="relative">
              <Input
                id="password"
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className={`h-12 rounded-xl pr-12 ${shake ? "animate-shake border-destructive" : ""}`}
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors p-1"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          {error && (
            <div className="rounded-xl bg-destructive/10 border border-destructive/20 px-3 py-2.5">
              <p className="text-sm text-destructive font-medium">{error}</p>
            </div>
          )}

          <Button
            type="submit"
            className="w-full h-12 bg-brand-600 hover:bg-brand-700 text-white rounded-xl font-semibold text-base"
            disabled={loading}
          >
            {loading ? (
              <span className="flex items-center gap-2">
                <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.4 0 0 5.4 0 12h4z" />
                </svg>
                Anmelden...
              </span>
            ) : "Anmelden"}
          </Button>
        </form>

        <p className="mt-6 text-center text-sm text-muted-foreground">
          Noch kein Konto?{" "}
          <Link href="/register" className="text-brand-600 font-semibold hover:underline">
            Registrieren
          </Link>
        </p>
      </div>
    </div>
  );
}
