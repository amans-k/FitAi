export interface ExercisePhase {
  name: string;
  targetAngles: Record<string, { min: number; max: number }>;
}

export interface CommonMistake {
  condition: string;
  tip: string;
  joint: string;
}

export interface Exercise {
  id: string;
  name: string;
  description: string;
  difficulty: "Beginner" | "Intermediate" | "Advanced";
  targetMuscles: string[];
  icon: string;
  phases: ExercisePhase[];
  mistakes: CommonMistake[];
  repJoint: string; // joint to track for rep detection
  repAngleUp: number;
  repAngleDown: number;
}

export const exercises: Exercise[] = [
  {
    id: "squats",
    name: "Squats",
    description: "A compound lower-body exercise that targets quads, glutes, and hamstrings.",
    difficulty: "Beginner",
    targetMuscles: ["Quads", "Glutes", "Hamstrings"],
    icon: "🦵", // Leg emoji for squats
    phases: [
      {
        name: "standing",
        targetAngles: { 
          leftKnee: { min: 160, max: 180 }, 
          rightKnee: { min: 160, max: 180 }, 
          leftHip: { min: 160, max: 180 }, 
          rightHip: { min: 160, max: 180 } 
        },
      },
      {
        name: "squat",
        targetAngles: { 
          leftKnee: { min: 70, max: 110 }, 
          rightKnee: { min: 70, max: 110 }, 
          leftHip: { min: 70, max: 110 }, 
          rightHip: { min: 70, max: 110 } 
        },
      },
    ],
    mistakes: [
      { condition: "kneeOverToe", tip: "Keep your knees behind your toes", joint: "leftKnee" },
      { condition: "backNotStraight", tip: "Keep your back straight", joint: "leftHip" },
    ],
    repJoint: "leftKnee",
    repAngleUp: 150,
    repAngleDown: 110,
  },
  {
    id: "pushups",
    name: "Push-ups",
    description: "A bodyweight exercise targeting chest, shoulders, and triceps.",
    difficulty: "Beginner",
    targetMuscles: ["Chest", "Shoulders", "Triceps"],
    icon: "⬇️⬆️", // Down-up arrows for pushups
    phases: [
      {
        name: "up",
        targetAngles: { 
          leftElbow: { min: 155, max: 180 }, 
          rightElbow: { min: 155, max: 180 } 
        },
      },
      {
        name: "down",
        targetAngles: { 
          leftElbow: { min: 60, max: 100 }, 
          rightElbow: { min: 60, max: 100 } 
        },
      },
    ],
    mistakes: [
      { condition: "hipDrop", tip: "Keep your hips level with shoulders", joint: "leftHip" },
      { condition: "elbowFlare", tip: "Keep elbows close to your body", joint: "leftElbow" },
    ],
    repJoint: "leftElbow",
    repAngleUp: 150,
    repAngleDown: 100,
  },
  {
    id: "lunges",
    name: "Lunges",
    description: "A unilateral leg exercise for balance, strength, and mobility.",
    difficulty: "Intermediate",
    targetMuscles: ["Quads", "Glutes", "Hamstrings"],
    icon: "🚶", // Walking person for lunges
    phases: [
      {
        name: "standing",
        targetAngles: { 
          leftKnee: { min: 160, max: 180 }, 
          rightKnee: { min: 160, max: 180 } 
        },
      },
      {
        name: "lunge",
        targetAngles: { 
          leftKnee: { min: 80, max: 100 }, 
          rightKnee: { min: 80, max: 100 } 
        },
      },
    ],
    mistakes: [
      { condition: "kneeOverToe", tip: "Front knee should stay over ankle", joint: "leftKnee" },
      { condition: "torsoLean", tip: "Keep your torso upright", joint: "leftHip" },
    ],
    repJoint: "leftKnee",
    repAngleUp: 150,
    repAngleDown: 100,
  },
  {
    id: "bicep-curls",
    name: "Bicep Curls",
    description: "An isolation exercise for the biceps using body weight or resistance.",
    difficulty: "Beginner",
    targetMuscles: ["Biceps", "Forearms"],
    icon: "💪⬆️", // Flexed bicep with up arrow
    phases: [
      {
        name: "extended",
        targetAngles: { 
          leftElbow: { min: 150, max: 180 }, 
          rightElbow: { min: 150, max: 180 } 
        },
      },
      {
        name: "curled",
        targetAngles: { 
          leftElbow: { min: 30, max: 60 }, 
          rightElbow: { min: 30, max: 60 } 
        },
      },
    ],
    mistakes: [
      { condition: "shoulderSwing", tip: "Keep your upper arms still", joint: "leftShoulder" },
      { condition: "bodySwing", tip: "Don't swing your body", joint: "leftHip" },
    ],
    repJoint: "leftElbow",
    repAngleUp: 140,
    repAngleDown: 60,
  },
  {
    id: "shoulder-press",
    name: "Shoulder Press",
    description: "An overhead pressing movement targeting the deltoids and triceps.",
    difficulty: "Intermediate",
    targetMuscles: ["Shoulders", "Triceps", "Upper Back"],
    icon: "⬆️🙌", // Up arrows with raised hands
    phases: [
      {
        name: "down",
        targetAngles: { 
          leftElbow: { min: 70, max: 100 }, 
          rightElbow: { min: 70, max: 100 } 
        },
      },
      {
        name: "up",
        targetAngles: { 
          leftElbow: { min: 155, max: 180 }, 
          rightElbow: { min: 155, max: 180 } 
        },
      },
    ],
    mistakes: [
      { condition: "backArch", tip: "Don't arch your lower back", joint: "leftHip" },
      { condition: "elbowFlare", tip: "Keep elbows in line with shoulders", joint: "leftElbow" },
    ],
    repJoint: "leftElbow",
    repAngleUp: 150,
    repAngleDown: 100,
  },
  {
    id: "plank",
    name: "Plank",
    description: "A core stability exercise that engages the entire body.",
    difficulty: "Beginner",
    targetMuscles: ["Core", "Shoulders", "Back"],
    icon: "📏", // Straight line for plank
    phases: [
      {
        name: "hold",
        targetAngles: { 
          leftElbow: { min: 80, max: 100 }, 
          rightElbow: { min: 80, max: 100 },
          leftHip: { min: 160, max: 180 },
          rightHip: { min: 160, max: 180 }
        },
      },
    ],
    mistakes: [
      { condition: "hipDrop", tip: "Keep your hips from sagging", joint: "leftHip" },
      { condition: "buttUp", tip: "Don't raise your butt too high", joint: "leftHip" },
    ],
    repJoint: "leftHip",
    repAngleUp: 170,
    repAngleDown: 160,
  },
  {
    id: "jumping-jacks",
    name: "Jumping Jacks",
    description: "A full-body cardio exercise that raises heart rate quickly.",
    difficulty: "Beginner",
    targetMuscles: ["Full Body", "Cardio"],
    icon: "🤸", // Person doing jumping jack
    phases: [
      {
        name: "together",
        targetAngles: { 
          leftShoulder: { min: 0, max: 30 },
          rightShoulder: { min: 0, max: 30 }
        },
      },
      {
        name: "apart",
        targetAngles: { 
          leftShoulder: { min: 120, max: 180 },
          rightShoulder: { min: 120, max: 180 }
        },
      },
    ],
    mistakes: [
      { condition: "armsNotStraight", tip: "Keep arms straight", joint: "leftElbow" },
      { condition: "notJumping", tip: "Jump with both feet", joint: "leftKnee" },
    ],
    repJoint: "leftShoulder",
    repAngleUp: 150,
    repAngleDown: 30,
  },
  {
    id: "mountain-climbers",
    name: "Mountain Climbers",
    description: "A dynamic exercise combining cardio and core strength.",
    difficulty: "Intermediate",
    targetMuscles: ["Core", "Shoulders", "Cardio"],
    icon: "⛰️", // Mountain for mountain climbers
    phases: [
      {
        name: "left",
        targetAngles: { 
          leftKnee: { min: 30, max: 60 },
          rightKnee: { min: 150, max: 180 }
        },
      },
      {
        name: "right",
        targetAngles: { 
          leftKnee: { min: 150, max: 180 },
          rightKnee: { min: 30, max: 60 }
        },
      },
    ],
    mistakes: [
      { condition: "hipUp", tip: "Keep hips down", joint: "leftHip" },
      { condition: "slowMovement", tip: "Move quickly but controlled", joint: "leftKnee" },
    ],
    repJoint: "leftKnee",
    repAngleUp: 150,
    repAngleDown: 60,
  },
  {
    id: "tricep-dips",
    name: "Tricep Dips",
    description: "An isolation exercise for the triceps using body weight.",
    difficulty: "Intermediate",
    targetMuscles: ["Triceps", "Shoulders"],
    icon: "🪑", // Chair for dips
    phases: [
      {
        name: "up",
        targetAngles: { 
          leftElbow: { min: 150, max: 180 }, 
          rightElbow: { min: 150, max: 180 } 
        },
      },
      {
        name: "down",
        targetAngles: { 
          leftElbow: { min: 60, max: 100 }, 
          rightElbow: { min: 60, max: 100 } 
        },
      },
    ],
    mistakes: [
      { condition: "shouldersHunched", tip: "Keep shoulders down", joint: "leftShoulder" },
      { condition: "elbowsOut", tip: "Keep elbows pointing back", joint: "leftElbow" },
    ],
    repJoint: "leftElbow",
    repAngleUp: 160,
    repAngleDown: 90,
  },
  {
    id: "burpees",
    name: "Burpees",
    description: "A full-body explosive exercise combining a squat, push-up, and jump.",
    difficulty: "Advanced",
    targetMuscles: ["Full Body", "Cardio"],
    icon: "💥", // Explosion for burpees
    phases: [
      {
        name: "stand",
        targetAngles: { 
          leftKnee: { min: 150, max: 180 },
          rightKnee: { min: 150, max: 180 }
        },
      },
      {
        name: "squat",
        targetAngles: { 
          leftKnee: { min: 70, max: 110 },
          rightKnee: { min: 70, max: 110 }
        },
      },
      {
        name: "plank",
        targetAngles: { 
          leftElbow: { min: 150, max: 180 },
          rightElbow: { min: 150, max: 180 }
        },
      },
    ],
    mistakes: [
      { condition: "noPushup", tip: "Perform a full push-up", joint: "leftElbow" },
      { condition: "noJump", tip: "Jump at the top", joint: "leftKnee" },
    ],
    repJoint: "leftKnee",
    repAngleUp: 160,
    repAngleDown: 90,
  },
  {
    id: "high-knees",
    name: "High Knees",
    description: "A cardio exercise that brings knees up towards the chest.",
    difficulty: "Intermediate",
    targetMuscles: ["Quads", "Hip Flexors", "Cardio"],
    icon: "🏃", // Running person
    phases: [
      {
        name: "left",
        targetAngles: { 
          leftKnee: { min: 30, max: 60 },
          rightKnee: { min: 150, max: 180 }
        },
      },
      {
        name: "right",
        targetAngles: { 
          leftKnee: { min: 150, max: 180 },
          rightKnee: { min: 30, max: 60 }
        },
      },
    ],
    mistakes: [
      { condition: "notHigh", tip: "Bring knees higher", joint: "leftKnee" },
      { condition: "slow", tip: "Move faster", joint: "leftKnee" },
    ],
    repJoint: "leftKnee",
    repAngleUp: 150,
    repAngleDown: 60,
  },
  {
    id: "side-plank",
    name: "Side Plank",
    description: "A core exercise targeting the obliques.",
    difficulty: "Intermediate",
    targetMuscles: ["Obliques", "Core", "Shoulders"],
    icon: "📐", // Right angle for side plank
    phases: [
      {
        name: "hold",
        targetAngles: { 
          leftHip: { min: 160, max: 180 },
          leftShoulder: { min: 80, max: 100 }
        },
      },
    ],
    mistakes: [
      { condition: "hipDrop", tip: "Don't let hips drop", joint: "leftHip" },
      { condition: "headForward", tip: "Keep head in line with spine", joint: "leftShoulder" },
    ],
    repJoint: "leftHip",
    repAngleUp: 170,
    repAngleDown: 160,
  }
];

export function getExerciseById(id: string): Exercise | undefined {
  return exercises.find((e) => e.id === id);
}