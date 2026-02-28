"use client";

import { useSearchParams, useParams } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Trophy, Clock, Dumbbell, TrendingUp, Flame, ChevronRight, Star
} from "lucide-react";
import { Suspense } from "react";

function formatDuration(durationMin: number): string {
  const hours = Math.floor(durationMin / 60);
  const mins = durationMin % 60;
  if (hours > 0 && mins > 0) return `${hours}h ${mins}min`;
  if (hours > 0) return `${hours}h`;
  return `${mins}min`;
}

function ConfettiPiece({ style }: { style: React.CSSProperties }) {
  return (
    <div
      className="absolute w-2 h-2 rounded-sm opacity-0"
      style={{
        ...style,
        animation: "confetti-fall 3s ease-in forwards",
      }}
    />
  );
}

const CONFETTI_COLORS = [
  "bg-yellow-400", "bg-brand-400", "bg-pink-400", "bg-green-400", "bg-orange-400", "bg-purple-400"
];

function SummaryContent() {
  const { id } = useParams();
  const searchParams = useSearchParams();

  let summary: any = null;
  try {
    const dataStr = searchParams.get("data");
    if (dataStr) summary = JSON.parse(decodeURIComponent(dataStr));
  } catch { }

  const durationMin = summary?.durationMin || 0;
  const totalVolume = summary?.totalVolume || 0;
  const exerciseCount = summary?.exerciseCount || 0;
  const totalSets = summary?.totalSets || 0;
  const prs = summary?.prs || [];

  // Generate random confetti pieces
  const confettiPieces = Array.from({ length: 20 }, (_, i) => ({
    id: i,
    left: `${Math.random() * 100}%`,
    delay: `${Math.random() * 1.5}s`,
    color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
    size: `${Math.random() * 8 + 4}px`,
  }));

  return (
    <div className="min-h-screen bg-gradient-to-b from-brand-600 via-brand-700 to-brand-800 flex flex-col relative overflow-hidden">
      {/* Confetti CSS animation */}
      <style>{`
        @keyframes confetti-fall {
          0% { transform: translateY(-20px) rotate(0deg); opacity: 1; }
          100% { transform: translateY(100vh) rotate(720deg); opacity: 0; }
        }
      `}</style>

      {/* Confetti pieces */}
      {confettiPieces.map((piece) => (
        <ConfettiPiece
          key={piece.id}
          style={{
            left: piece.left,
            top: "-10px",
            animationDelay: piece.delay,
            width: piece.size,
            height: piece.size,
            backgroundColor: "currentColor",
          }}
        />
      ))}

      {/* Hero */}
      <div className="px-5 pt-12 pb-6 text-center relative z-10">
        <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-white/20 backdrop-blur mb-4">
          <Trophy className="h-10 w-10 text-white" />
        </div>
        <h1 className="text-3xl font-black text-white mb-1">
          Starkes Training!
        </h1>
        <p className="text-brand-200 text-sm">
          Weiter so – Konsistenz ist der Schlüssel
        </p>
      </div>

      {/* Stats Grid */}
      <div className="px-5 grid grid-cols-2 gap-3 mb-4 relative z-10">
        <Card className="border-0 bg-white/15 backdrop-blur rounded-2xl">
          <CardContent className="p-4 text-center">
            <Clock className="h-5 w-5 text-brand-200 mx-auto mb-1" />
            <p className="text-2xl font-black text-white">
              {formatDuration(durationMin)}
            </p>
            <p className="text-xs text-brand-200">Dauer</p>
          </CardContent>
        </Card>

        <Card className="border-0 bg-white/15 backdrop-blur rounded-2xl">
          <CardContent className="p-4 text-center">
            <TrendingUp className="h-5 w-5 text-brand-200 mx-auto mb-1" />
            <p className="text-2xl font-black text-white">
              {totalVolume >= 1000 ? `${(totalVolume / 1000).toFixed(1)}t` : `${totalVolume}kg`}
            </p>
            <p className="text-xs text-brand-200">Gesamtvolumen</p>
          </CardContent>
        </Card>

        <Card className="border-0 bg-white/15 backdrop-blur rounded-2xl">
          <CardContent className="p-4 text-center">
            <Dumbbell className="h-5 w-5 text-brand-200 mx-auto mb-1" />
            <p className="text-2xl font-black text-white">{exerciseCount}</p>
            <p className="text-xs text-brand-200">Übungen</p>
          </CardContent>
        </Card>

        <Card className="border-0 bg-white/15 backdrop-blur rounded-2xl">
          <CardContent className="p-4 text-center">
            <Flame className="h-5 w-5 text-brand-200 mx-auto mb-1" />
            <p className="text-2xl font-black text-white">{totalSets}</p>
            <p className="text-xs text-brand-200">Sätze</p>
          </CardContent>
        </Card>
      </div>

      {/* Personal Records */}
      {prs.length > 0 && (
        <div className="px-5 mb-4 relative z-10">
          <h3 className="text-sm font-bold text-brand-200 uppercase tracking-wider mb-2">
            Neue Personal Records!
          </h3>
          <div className="space-y-2">
            {prs.map((pr: any, idx: number) => (
              <Card key={idx} className="border-0 bg-gradient-to-r from-yellow-400/20 to-orange-400/20 backdrop-blur rounded-2xl overflow-hidden">
                <CardContent className="p-4 flex items-center gap-3">
                  <div className="h-10 w-10 rounded-full bg-yellow-400/30 flex items-center justify-center">
                    <Star className="h-5 w-5 text-yellow-300" />
                  </div>
                  <div className="flex-1">
                    <p className="text-white font-bold text-sm">{pr.exerciseName}</p>
                    <p className="text-brand-200 text-xs">
                      {pr.weight}kg × {pr.reps} Wdh. → Est. 1RM: {pr.estimated1RM}kg
                    </p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* Bottom Actions */}
      <div className="mt-auto px-5 pb-8 space-y-3 relative z-10">
        <Link href="/customer/progress">
          <Button
            variant="outline"
            className="w-full rounded-2xl h-12 font-semibold border-white/30 text-white hover:bg-white/10 bg-transparent"
          >
            <TrendingUp className="h-4 w-4 mr-2" />
            Fortschritt ansehen
          </Button>
        </Link>
        <Link href="/customer/dashboard">
          <Button className="w-full bg-white text-brand-700 hover:bg-brand-50 rounded-2xl h-14 text-base font-bold shadow-xl">
            Zurück zum Dashboard
            <ChevronRight className="h-5 w-5 ml-1" />
          </Button>
        </Link>
      </div>
    </div>
  );
}

export default function SummaryPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-brand-600 flex items-center justify-center">
        <div className="text-white text-lg">Laden...</div>
      </div>
    }>
      <SummaryContent />
    </Suspense>
  );
}
