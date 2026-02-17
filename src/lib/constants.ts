export const GOALS = [
  { label: "Kein Ziel erfasst", value: "none" },
  { label: "Gewichtsreduktion", value: "weight_loss" },
  { label: "Muskelaufbau", value: "muscle_gain" },
  { label: "Ausdauer verbessern", value: "endurance" },
  { label: "Muskelerhalt", value: "muscle_maintain" },
  { label: "Gleichgewicht + Koordination", value: "balance" },
  { label: "Reha", value: "rehab" },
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
    case "Maschine": return "bg-blue-100 text-blue-800";
    case "Seilzug": return "bg-purple-100 text-purple-800";
    case "Freigewicht": return "bg-orange-100 text-orange-800";
    case "Körpergewicht": return "bg-green-100 text-green-800";
    case "Cardio": return "bg-red-100 text-red-800";
    default: return "bg-gray-100 text-gray-800";
  }
}
