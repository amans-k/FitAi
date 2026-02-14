import * as poseDetection from "@tensorflow-models/pose-detection";
import * as tf from "@tensorflow/tfjs";

let detector: poseDetection.PoseDetector | null = null;
let isInitializing = false;

export async function initPoseDetector(): Promise<poseDetection.PoseDetector> {
  if (detector) return detector;
  if (isInitializing) {
    // Wait if already initializing
    while (isInitializing) {
      await new Promise(resolve => setTimeout(resolve, 100));
    }
    return detector!;
  }

  isInitializing = true;
  
  try {
    // Initialize TensorFlow backend properly
    console.log("Initializing TensorFlow...");
    await tf.ready();
    
    // Try WebGL first, fallback to CPU
    try {
      await tf.setBackend('webgl');
      console.log("Using WebGL backend");
    } catch (e) {
      console.warn("WebGL failed, falling back to CPU:", e);
      await tf.setBackend('cpu');
    }
    
    console.log("TensorFlow backend:", tf.getBackend());
    
    // Load MoveNet model
    console.log("Loading MoveNet model...");
    detector = await poseDetection.createDetector(
      poseDetection.SupportedModels.MoveNet,
      {
        modelType: poseDetection.movenet.modelType.SINGLEPOSE_THUNDER,
        enableSmoothing: true,
      }
    );
    
    console.log("Pose detector initialized successfully");
    return detector;
  } catch (error) {
    console.error("Failed to initialize pose detector:", error);
    throw error;
  } finally {
    isInitializing = false;
  }
}

// ✅ FIXED: Added missing comma after video parameter
export async function detectPose(
  video: HTMLVideoElement,
  options?: { flipHorizontal?: boolean }
): Promise<poseDetection.Pose[]> {
  if (!detector) {
    throw new Error("Detector not initialized. Call initPoseDetector() first.");
  }
  
  try {
    const poses = await detector.estimatePoses(video, {
      flipHorizontal: options?.flipHorizontal ?? true, // Mirror for selfie view
    });
    return poses;
  } catch (error) {
    console.error("Pose detection error:", error);
    return [];
  }
}

export interface JointAngles {
  leftElbow: number;
  rightElbow: number;
  leftKnee: number;
  rightKnee: number;
  leftHip: number;
  rightHip: number;
  leftShoulder: number;
  rightShoulder: number;
  leftAnkle?: number;
  rightAnkle?: number;
  leftWrist?: number;
  rightWrist?: number;
}

function angleBetweenPoints(
  a: { x: number; y: number; score?: number },
  b: { x: number; y: number; score?: number },
  c: { x: number; y: number; score?: number }
): number {
  // Check confidence scores
  const minConfidence = 0.3;
  if ((a.score ?? 1) < minConfidence || 
      (b.score ?? 1) < minConfidence || 
      (c.score ?? 1) < minConfidence) {
    return 0;
  }

  const ba = { x: a.x - b.x, y: a.y - b.y };
  const bc = { x: c.x - b.x, y: c.y - b.y };
  
  const dot = ba.x * bc.x + ba.y * bc.y;
  const magBA = Math.sqrt(ba.x * ba.x + ba.y * ba.y);
  const magBC = Math.sqrt(bc.x * bc.x + bc.y * bc.y);
  
  if (magBA === 0 || magBC === 0) return 0;
  
  const cosAngle = Math.max(-1, Math.min(1, dot / (magBA * magBC)));
  return (Math.acos(cosAngle) * 180) / Math.PI;
}

// MoveNet keypoint indices (official)
export const KP = {
  nose: 0,
  leftEye: 1,
  rightEye: 2,
  leftEar: 3,
  rightEar: 4,
  leftShoulder: 5,
  rightShoulder: 6,
  leftElbow: 7,
  rightElbow: 8,
  leftWrist: 9,
  rightWrist: 10,
  leftHip: 11,
  rightHip: 12,
  leftKnee: 13,
  rightKnee: 14,
  leftAnkle: 15,
  rightAnkle: 16,
};

export function calculateAngles(keypoints: poseDetection.Keypoint[]): JointAngles {
  const get = (i: number) => ({
    x: keypoints[i]?.x ?? 0,
    y: keypoints[i]?.y ?? 0,
    score: keypoints[i]?.score
  });

  return {
    leftElbow: angleBetweenPoints(
      get(KP.leftShoulder), 
      get(KP.leftElbow), 
      get(KP.leftWrist)
    ),
    rightElbow: angleBetweenPoints(
      get(KP.rightShoulder), 
      get(KP.rightElbow), 
      get(KP.rightWrist)
    ),
    leftKnee: angleBetweenPoints(
      get(KP.leftHip), 
      get(KP.leftKnee), 
      get(KP.leftAnkle)
    ),
    rightKnee: angleBetweenPoints(
      get(KP.rightHip), 
      get(KP.rightKnee), 
      get(KP.rightAnkle)
    ),
    leftHip: angleBetweenPoints(
      get(KP.leftShoulder), 
      get(KP.leftHip), 
      get(KP.leftKnee)
    ),
    rightHip: angleBetweenPoints(
      get(KP.rightShoulder), 
      get(KP.rightHip), 
      get(KP.rightKnee)
    ),
    leftShoulder: angleBetweenPoints(
      get(KP.leftElbow), 
      get(KP.leftShoulder), 
      get(KP.leftHip)
    ),
    rightShoulder: angleBetweenPoints(
      get(KP.rightElbow), 
      get(KP.rightShoulder), 
      get(KP.rightHip)
    ),
    leftAnkle: angleBetweenPoints(
      get(KP.leftKnee), 
      get(KP.leftAnkle), 
      get(KP.leftHip)
    ),
    rightAnkle: angleBetweenPoints(
      get(KP.rightKnee), 
      get(KP.rightAnkle), 
      get(KP.rightHip)
    ),
    leftWrist: angleBetweenPoints(
      get(KP.leftElbow), 
      get(KP.leftWrist), 
      { x: get(KP.leftWrist).x + 10, y: get(KP.leftWrist).y, score: 1 }
    ),
    rightWrist: angleBetweenPoints(
      get(KP.rightElbow), 
      get(KP.rightWrist), 
      { x: get(KP.rightWrist).x - 10, y: get(KP.rightWrist).y, score: 1 }
    ),
  };
}

// Skeleton connections for drawing
export const SKELETON_CONNECTIONS: [number, number][] = [
  [KP.leftShoulder, KP.rightShoulder], // shoulders
  [KP.leftShoulder, KP.leftElbow], // left arm
  [KP.leftElbow, KP.leftWrist],
  [KP.rightShoulder, KP.rightElbow], // right arm
  [KP.rightElbow, KP.rightWrist],
  [KP.leftShoulder, KP.leftHip], // torso
  [KP.rightShoulder, KP.rightHip],
  [KP.leftHip, KP.rightHip], // hips
  [KP.leftHip, KP.leftKnee], // left leg
  [KP.leftKnee, KP.leftAnkle],
  [KP.rightHip, KP.rightKnee], // right leg
  [KP.rightKnee, KP.rightAnkle],
];

export function drawSkeleton(
  ctx: CanvasRenderingContext2D,
  keypoints: poseDetection.Keypoint[],
  incorrectJoints: Set<string> = new Set(),
  width: number,
  height: number
) {
  const minConfidence = 0.3;

  // Clear canvas
  ctx.clearRect(0, 0, width, height);

  // Draw connections
  ctx.lineWidth = 3;
  SKELETON_CONNECTIONS.forEach(([i, j]) => {
    const a = keypoints[i];
    const b = keypoints[j];
    
    if (a && b && (a.score ?? 0) > minConfidence && (b.score ?? 0) > minConfidence) {
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      
      // Check if any joint in this connection is incorrect
      const jointNames = Object.entries(KP);
      const jointA = jointNames.find(([, v]) => v === i)?.[0] || "";
      const jointB = jointNames.find(([, v]) => v === j)?.[0] || "";
      
      if (incorrectJoints.has(jointA) || incorrectJoints.has(jointB)) {
        ctx.strokeStyle = "hsl(0, 80%, 60%)"; // Red for incorrect
      } else {
        ctx.strokeStyle = "hsl(150, 80%, 50%)"; // Green for correct
      }
      
      ctx.stroke();
    }
  });

  // Draw keypoints
  const jointNames = Object.entries(KP);
  keypoints.forEach((kp, idx) => {
    if ((kp.score ?? 0) > minConfidence) {
      const jointEntry = jointNames.find(([, v]) => v === idx);
      const jointName = jointEntry ? jointEntry[0] : "";
      const isIncorrect = incorrectJoints.has(jointName);

      ctx.beginPath();
      ctx.arc(kp.x, kp.y, isIncorrect ? 8 : 5, 0, 2 * Math.PI);
      ctx.fillStyle = isIncorrect ? "hsl(0, 80%, 60%)" : "hsl(150, 80%, 50%)";
      ctx.fill();

      if (isIncorrect) {
        ctx.beginPath();
        ctx.arc(kp.x, kp.y, 12, 0, 2 * Math.PI);
        ctx.strokeStyle = "hsl(0, 80%, 60%)";
        ctx.lineWidth = 2;
        ctx.stroke();
      }
    }
  });
}

// Helper function to check if detector is ready
export function isDetectorReady(): boolean {
  return detector !== null;
}

// Reset detector (useful for cleanup)
export function resetDetector() {
  if (detector) {
    try {
      detector.dispose();
    } catch (e) {
      console.warn("Error disposing detector:", e);
    }
    detector = null;
  }
}