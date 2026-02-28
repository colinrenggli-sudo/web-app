"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import Link from "next/link";
import { Eye, EyeOff, Dumbbell, Check } from "lucide-react";

function PasswordStrength({ password }: { password: string }) {
  const checks = [
    { label: "Mindestens 8 Zeichen", ok: password.length >= 8 },
    { label: "Grossbuchstabe", ok: /[A-Z]/.test(password) },
    { label: "Zahl", ok: /[0-9]/.test(password) },
  ];
  const score = checks.filter((c) => c.ok).length;
  const colors = ["bg-destructive", "bg-yellow-500", "bg-yellow-500", "bg-green-500"];
  const labels = ["", "Schwach", "Mittel", "Stark"];

  if (!password) return null;

  return (
    <div className="mt-2 space-y-1.5">
      <div className="flex gap-1.5">
        {[0, 1, 2].map((i) => (
          <div
            key={i}
            className={`h-1.5 flex-1 rounded-full transition-all duration-300 ${
              i < score ? colors[score] : "bg-muted"
            }`}
          />
        ))}
      </div>
      {score > 0 && (
        <p className={`text-xs font-medium ${score === 3 ? "text-green-600" : "text-yellow-600"}`}>
          {labels[score]}
        </p>
      )}
      <div className="space-y-0.5">
        {checks.map((c) => (
          <div key={c.label} className="flex items-center gap-1.5">
            <Check className={`h-3 w-3 ${c.ok ? "text-green-600" : "text-muted-foreground"}`} />
            <span className={`text-xs ${c.ok ? "text-foreground" : "text-muted-foreground"}`}>
              {c.label}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function RegisterPage() {
  const [form, setForm] = useState({
    firstname: "",
    surname: "",
    email: "",
    password: "",
    passwordConfirm: "",
    birthdate: "",
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    if (form.password !== form.passwordConfirm) {
      setError("Die Passwörter stimmen nicht überein.");
      return;
    }
    if (form.password.length < 8) {
      setError("Das Passwort muss mindestens 8 Zeichen lang sein.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          firstname: form.firstname,
          surname: form.surname,
          email: form.email,
          password: form.password,
          birthdate: form.birthdate,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.message || "Registrierung fehlgeschlagen.");
        setLoading(false);
        return;
      }
      await signIn("credentials", { email: form.email, password: form.password, redirect: false });
      router.push("/onboarding");
      router.refresh();
    } catch {
      setError("Ein Fehler ist aufgetreten.");
      setLoading(false);
    }
  }

  const f = (field: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm({ ...form, [field]: e.target.value });

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-b from-brand-600 to-brand-800">
      <div className="flex flex-col items-center pt-12 pb-6 px-5">
        <div className="h-14 w-14 rounded-2xl bg-white/20 backdrop-blur flex items-center justify-center mb-3">
          <Dumbbell className="h-7 w-7 text-white" />
        </div>
        <h1 className="text-2xl font-black text-white tracking-tight">GymLink</h1>
      </div>

      <div className="flex-1 bg-background rounded-t-3xl px-5 pt-7 pb-8 max-w-md w-full mx-auto">
        <h2 className="text-xl font-bold text-foreground mb-1">Konto erstellen</h2>
        <p className="text-sm text-muted-foreground mb-5">Starte deine Fitnessreise</p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="firstname" className="text-sm font-semibold">Vorname</Label>
              <Input id="firstname" value={form.firstname} onChange={f("firstname")} className="h-11 rounded-xl" required />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="surname" className="text-sm font-semibold">Nachname</Label>
              <Input id="surname" value={form.surname} onChange={f("surname")} className="h-11 rounded-xl" required />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="email" className="text-sm font-semibold">E-Mail</Label>
            <Input id="email" type="email" autoComplete="email" value={form.email} onChange={f("email")} className="h-11 rounded-xl" required />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="birthdate" className="text-sm font-semibold">Geburtsdatum</Label>
            <Input id="birthdate" type="date" value={form.birthdate} onChange={f("birthdate")} className="h-11 rounded-xl" required />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="password" className="text-sm font-semibold">Passwort</Label>
            <div className="relative">
              <Input
                id="password"
                type={showPassword ? "text" : "password"}
                autoComplete="new-password"
                value={form.password}
                onChange={f("password")}
                className="h-11 rounded-xl pr-12"
                required
              />
              <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground p-1">
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
            <PasswordStrength password={form.password} />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="passwordConfirm" className="text-sm font-semibold">Passwort bestätigen</Label>
            <div className="relative">
              <Input
                id="passwordConfirm"
                type={showConfirm ? "text" : "password"}
                autoComplete="new-password"
                value={form.passwordConfirm}
                onChange={f("passwordConfirm")}
                className={`h-11 rounded-xl pr-12 ${
                  form.passwordConfirm && form.password !== form.passwordConfirm
                    ? "border-destructive" : ""
                }`}
                required
              />
              <button type="button" onClick={() => setShowConfirm(!showConfirm)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground p-1">
                {showConfirm ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
            {form.passwordConfirm && form.password !== form.passwordConfirm && (
              <p className="text-xs text-destructive">Passwörter stimmen nicht überein</p>
            )}
          </div>

          {error && (
            <div className="rounded-xl bg-destructive/10 border border-destructive/20 px-3 py-2.5">
              <p className="text-sm text-destructive font-medium">{error}</p>
            </div>
          )}

          <Button
            type="submit"
            className="w-full h-12 bg-brand-600 hover:bg-brand-700 text-white rounded-xl font-semibold"
            disabled={loading}
          >
            {loading ? (
              <span className="flex items-center gap-2">
                <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.4 0 0 5.4 0 12h4z" />
                </svg>
                Wird erstellt...
              </span>
            ) : "Registrieren"}
          </Button>
        </form>

        <p className="mt-5 text-center text-sm text-muted-foreground">
          Bereits registriert?{" "}
          <Link href="/login" className="text-brand-600 font-semibold hover:underline">
            Anmelden
          </Link>
        </p>
      </div>
    </div>
  );
}
