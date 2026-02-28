export const GOALS = [
  { label: "Kein Ziel erfasst", value: "none" },
  { label: "Hypertrophie", value: "hypertrophy" },
  { label: "Maximalkraft", value: "strength" },
  { label: "Gewichtsreduktion", value: "weight_loss" },
  { label: "Ausdauer verbessern", value: "endurance" },
  { label: "Muskelerhalt", value: "muscle_maintain" },
  { label: "Reha & Mobilität", value: "rehab" },
] as const;

export const GOAL_EDUCATION: Record<string, {
  emoji: string;
  title: string;
  subtitle: string;
  keyPoints: string[];
  tip: string;
}> = {
  hypertrophy: {
    emoji: "💪",
    title: "Hypertrophie",
    subtitle: "Maximales Muskelwachstum durch progressive Überlastung",
    keyPoints: [
      "8–12 Wiederholungen pro Satz für optimales Muskelwachstum",
      "3–4 Sätze pro Übung, 60–90 Sekunden Pause",
      "Progressive Überlastung: Jede Woche mehr Gewicht oder Wdh.",
      "Proteinzufuhr: 1.8–2.2 g pro kg Körpergewicht täglich",
      "3–5 Trainingseinheiten pro Woche empfohlen",
    ],
    tip: "Der wichtigste Faktor ist progressive Überlastung – steigere jede Session minimal das Gewicht oder die Wiederholungen.",
  },
  strength: {
    emoji: "🏋️",
    title: "Maximalkraft",
    subtitle: "Schwere Gewichte, wenige Wiederholungen",
    keyPoints: [
      "1–5 Wiederholungen mit 80–95% deines 1RM",
      "3–5 Minuten Pause zwischen den Sätzen",
      "Fokus auf Grundübungen: Squat, Deadlift, Bench, Overhead Press",
      "3–4 Trainingseinheiten pro Woche ausreichend",
      "Periodisierung: Abwechslung von schwer und leicht",
    ],
    tip: "Technik vor Gewicht – saubere Ausführung verhindert Verletzungen und steigert langfristig die Leistung.",
  },
  weight_loss: {
    emoji: "🔥",
    title: "Gewichtsreduktion",
    subtitle: "Kaloriendefizit + Krafttraining = nachhaltige Fettreduktion",
    keyPoints: [
      "Kaloriendefizit von 300–500 kcal/Tag ist der Schlüssel",
      "Krafttraining erhält Muskelmasse während des Abnehmens",
      "Hohe Proteinzufuhr (1.8–2.2 g/kg) sättigt und schützt Muskeln",
      "Cardio ergänzt das Defizit, ist aber nicht zwingend nötig",
      "4–5 Trainingseinheiten pro Woche maximieren den Kalorienverbrauch",
    ],
    tip: "Berechne deinen TDEE (Tageskalorienbedarf) und ziehe 400 kcal ab – das ist dein tägliches Kalorienziel.",
  },
  endurance: {
    emoji: "🏃",
    title: "Ausdauer verbessern",
    subtitle: "Zone-2-Training für maximale Ausdauerleistung",
    keyPoints: [
      "Zone 2: 60–70% deiner maximalen Herzfrequenz (220 – Alter)",
      "Lange, konstante Sessions (45–90 Min.) aufbauen Grundlagenausdauer",
      "3–5 Cardio-Sessions pro Woche für messbare Fortschritte",
      "Progressiv steigern: Erst Dauer erhöhen, dann Intensität",
      "Ergänze mit 1–2× Krafttraining für Verletzungsprävention",
    ],
    tip: "Du solltest während Zone-2-Training noch bequem sprechen können. Wenn du keine ganzen Sätze mehr schaffst, ist die Intensität zu hoch.",
  },
  muscle_maintain: {
    emoji: "⚖️",
    title: "Muskelerhalt",
    subtitle: "Muskeln halten bei Kaloriengleichgewicht oder Diät",
    keyPoints: [
      "2–3 Trainingseinheiten pro Woche reichen zum Erhalten",
      "Kaloriengleichgewicht oder moderates Defizit (-200–300 kcal)",
      "Proteinzufuhr hoch halten: min. 1.6–2.0 g/kg Körpergewicht",
      "Trainingsvolumen kann leicht reduziert, Intensität gehalten werden",
      "Fokus auf Grundübungen mit moderatem Gewicht",
    ],
    tip: "Muskelerhalt braucht deutlich weniger Training als Muskelaufbau – 2× pro Woche mit guter Intensität reicht aus.",
  },
  rehab: {
    emoji: "🩺",
    title: "Reha & Mobilität",
    subtitle: "Sanfter Wiedereinstieg und Beweglichkeit verbessern",
    keyPoints: [
      "Leichte Gewichte mit hohen Wiederholungen (15–20 Wdh.)",
      "Keine maximale Erschöpfung – Schmerzen immer vermeiden",
      "Mobility-Übungen und Dehnen täglich möglich",
      "Geduld ist entscheidend – Übertraining verschlimmert Verletzungen",
      "Rücksprache mit Arzt oder Physiotherapeut empfohlen",
    ],
    tip: "\"No pain, no gain\" gilt hier NICHT. Stoppe sofort bei Schmerz und passe das Gewicht an.",
  },
};

export const FITNESS_LEVELS = [
  {
    value: "beginner",
    label: "Einsteiger",
    description: "Weniger als 1 Jahr Training",
    emoji: "🌱",
  },
  {
    value: "intermediate",
    label: "Fortgeschritten",
    description: "1–3 Jahre regelmässiges Training",
    emoji: "💪",
  },
  {
    value: "advanced",
    label: "Experte",
    description: "3+ Jahre, ich kenne mich gut aus",
    emoji: "🏆",
  },
] as const;

export const ACTIVITY_LEVELS = [
  { value: "sedentary", label: "Überwiegend sitzend", description: "Büroarbeit, kaum Bewegung", multiplier: 1.2 },
  { value: "light", label: "Leicht aktiv", description: "1–2× Sport pro Woche", multiplier: 1.375 },
  { value: "moderate", label: "Mässig aktiv", description: "3–4× Sport pro Woche", multiplier: 1.55 },
  { value: "active", label: "Sehr aktiv", description: "5–7× Sport pro Woche", multiplier: 1.725 },
  { value: "very_active", label: "Extrem aktiv", description: "Tägliches intensives Training / körperl. Arbeit", multiplier: 1.9 },
] as const;

export const EXERCISE_CATEGORIES = [
  { label: "Maschine", value: "Maschine" },
  { label: "Seilzug", value: "Seilzug" },
  { label: "Freigewicht", value: "Freigewicht" },
  { label: "Körpergewicht", value: "Körpergewicht" },
  { label: "Cardio", value: "Cardio" },
] as const;

export function getGoalLabel(value: string | null | undefined): string {
  if (!value || value === "none") return "Kein Ziel erfasst";
  return GOALS.find((g) => g.value === value)?.label ?? value;
}

export function getCategoryColor(category: string): string {
  switch (category) {
    case "Maschine":     return "bg-blue-100 text-blue-800 dark:bg-blue-900/40 dark:text-blue-300";
    case "Seilzug":      return "bg-purple-100 text-purple-800 dark:bg-purple-900/40 dark:text-purple-300";
    case "Freigewicht":  return "bg-orange-100 text-orange-800 dark:bg-orange-900/40 dark:text-orange-300";
    case "Körpergewicht": return "bg-green-100 text-green-800 dark:bg-green-900/40 dark:text-green-300";
    case "Cardio":       return "bg-red-100 text-red-800 dark:bg-red-900/40 dark:text-red-300";
    default:             return "bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300";
  }
}

/** Mifflin-St Jeor BMR + activity multiplier → TDEE */
export function calculateTDEE(
  weightKg: number,
  heightCm: number,
  ageYears: number,
  isMale: boolean,
  activityLevel: string
): number {
  const bmr = isMale
    ? 10 * weightKg + 6.25 * heightCm - 5 * ageYears + 5
    : 10 * weightKg + 6.25 * heightCm - 5 * ageYears - 161;
  const multiplier = ACTIVITY_LEVELS.find((a) => a.value === activityLevel)?.multiplier ?? 1.55;
  return Math.round(bmr * multiplier);
}
