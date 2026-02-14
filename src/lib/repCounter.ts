import { ExercisePhase } from "./exercises";

export interface RepState {
  count: number;
  phase: "idle" | "up" | "down" | "standing" | "squat" | "lunge" | "extended" | "curled" | "hold" | "together" | "apart" | "left" | "right";
  lastAngle: number;
  direction: "up" | "down" | null;
  scores: number[];
  currentAccuracy: number;
}

export function createRepState(): RepState {
  return {
    count: 0,
    phase: "idle",
    lastAngle: 0,
    direction: null,
    scores: [],
    currentAccuracy: 0,
  };
}

export function updateRepState(
  state: RepState,
  currentAngle: number,
  angleUp: number,
  angleDown: number,
  accuracy: number
): RepState {
  const newState = { ...state, currentAccuracy: accuracy };
  
  // Determine direction
  if (currentAngle > state.lastAngle + 5) {
    newState.direction = "up";
  } else if (currentAngle < state.lastAngle - 5) {
    newState.direction = "down";
  }

  // Count reps based on angle thresholds
  if (newState.direction === "up" && currentAngle > angleUp) {
    newState.count = state.count + 1;
    newState.scores = [...state.scores, accuracy];
  }

  // Update phase based on angle
  if (currentAngle > angleUp) {
    newState.phase = "up";
  } else if (currentAngle < angleDown) {
    newState.phase = "down";
  } else {
    newState.phase = state.phase; // Keep current phase
  }

  newState.lastAngle = currentAngle;
  return newState;
}

export function calculateAccuracy(
  currentAngles: Record<string, number>,
  targetAngles: Record<string, { min: number; max: number }>
): number {
  let totalDeviation = 0;
  let totalJoints = 0;

  Object.entries(targetAngles).forEach(([joint, range]) => {
    const current = currentAngles[joint];
    if (current !== undefined) {
      const target = (range.min + range.max) / 2;
      const tolerance = (range.max - range.min) / 2;
      const deviation = Math.abs(current - target) / tolerance;
      totalDeviation += Math.min(deviation, 1);
      totalJoints++;
    }
  });

  if (totalJoints === 0) return 0;
  return Math.max(0, 1 - totalDeviation / totalJoints);
}

export function getIncorrectJoints(
  currentAngles: Record<string, number>,
  targetAngles: Record<string, { min: number; max: number }>
): Set<string> {
  const incorrect = new Set<string>();

  Object.entries(targetAngles).forEach(([joint, range]) => {
    const current = currentAngles[joint];
    if (current !== undefined && (current < range.min || current > range.max)) {
      incorrect.add(joint);
    }
  });

  return incorrect;
}