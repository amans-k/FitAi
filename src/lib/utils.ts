import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatTime(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

export function calculateCalories(reps: number, exercise: string): number {
  // Approximate calories per rep for different exercises
  const caloriesPerRep: Record<string, number> = {
    squats: 0.3,
    pushups: 0.4,
    lunges: 0.35,
    "bicep-curls": 0.2,
    "shoulder-press": 0.25,
    plank: 0.1,
    "jumping-jacks": 0.5,
    "mountain-climbers": 0.45,
    "tricep-dips": 0.3,
    burpees: 1.2,
    "high-knees": 0.4,
    "side-plank": 0.15,
  };
  
  return Math.round(reps * (caloriesPerRep[exercise] || 0.3));
}

export function getDifficultyColor(difficulty: string): string {
  switch (difficulty) {
    case "Beginner": return "text-green-500 bg-green-500/10";
    case "Intermediate": return "text-yellow-500 bg-yellow-500/10";
    case "Advanced": return "text-red-500 bg-red-500/10";
    default: return "text-gray-500 bg-gray-500/10";
  }
}