import { useEffect, useRef, useState, useCallback } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { getExerciseById } from "@/lib/exercises";
import { initPoseDetector, detectPose, calculateAngles, drawSkeleton, resetDetector } from "@/lib/poseDetection";
import { createRepState, updateRepState, calculateAccuracy, getIncorrectJoints, type RepState } from "@/lib/repCounter";
import { 
  speak, 
  speakRepCount, 
  speakCorrection, 
  speakEncouragement, 
  speakSetComplete, 
  setVoiceEnabled,
  speakFormStatus,
  resetVoiceState,
  speakAngleCorrection,
  speakInstruction
} from "@/lib/voiceFeedback";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Camera, Pause, Play, Square, Volume2, VolumeX, RefreshCw, Info } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useIsMobile } from "@/hooks/use-mobile";
import { motion, AnimatePresence } from "framer-motion";

export default function WorkoutSession() {
  const { exerciseId } = useParams<{ exerciseId: string }>();
  const navigate = useNavigate();
  const exercise = getExerciseById(exerciseId || "");
  const isMobile = useIsMobile();

  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animFrameRef = useRef<number>(0);

  const [isLoading, setIsLoading] = useState(true);
  const [isInitializing, setIsInitializing] = useState(false);
  const [isRunning, setIsRunning] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [voiceOn, setVoiceOn] = useState(true);
  const [repState, setRepState] = useState<RepState>(createRepState());
  const [currentTip, setCurrentTip] = useState("");
  const [currentInstruction, setCurrentInstruction] = useState("");
  const [timer, setTimer] = useState(0);
  const [cameraError, setCameraError] = useState("");
  const [detectorError, setDetectorError] = useState("");
  const [retryCount, setRetryCount] = useState(0);
  const [lastAccuracy, setLastAccuracy] = useState(0);
  const [showInstructions, setShowInstructions] = useState(true);
  const [instructionStep, setInstructionStep] = useState(0);
  const [continuousGuidance, setContinuousGuidance] = useState(true);

  const repStateRef = useRef(repState);
  repStateRef.current = repState;

  // Exercise instructions based on exercise type
  const getExerciseInstructions = (exerciseId: string) => {
    const instructions: Record<string, string[]> = {
      squats: [
        "Stand with feet shoulder-width apart",
        "Keep your back straight and chest up",
        "Lower your body as if sitting in a chair",
        "Go down until thighs are parallel to ground",
        "Push through heels to return to starting position"
      ],
      pushups: [
        "Start in plank position with hands shoulder-width apart",
        "Keep your body in a straight line from head to heels",
        "Lower your chest toward the ground",
        "Elbows at 45 degrees to your body",
        "Push back up to starting position"
      ],
      lunges: [
        "Stand with feet together",
        "Take a big step forward with right leg",
        "Lower hips until both knees are at 90 degrees",
        "Front knee above ankle, back knee off ground",
        "Push off to return to start"
      ],
      "bicep-curls": [
        "Stand with arms at sides, palms forward",
        "Keep elbows tucked at your sides",
        "Curl weights up toward shoulders",
        "Squeeze biceps at the top",
        "Lower slowly back to start"
      ],
      "shoulder-press": [
        "Stand or sit with weights at shoulder height",
        "Palms forward, elbows at 90 degrees",
        "Press weights overhead until arms are straight",
        "Keep core tight, don't arch back",
        "Lower slowly back to shoulders"
      ],
      plank: [
        "Lie face down, then lift onto forearms and toes",
        "Elbows directly under shoulders",
        "Keep body in straight line from head to heels",
        "Squeeze glutes and core",
        "Hold position without sagging hips"
      ],
      "jumping-jacks": [
        "Stand with feet together, arms at sides",
        "Jump while spreading legs wide",
        "Simultaneously raise arms overhead",
        "Jump back to starting position",
        "Land softly with knees slightly bent"
      ],
      "mountain-climbers": [
        "Start in plank position",
        "Drive right knee toward chest",
        "Quickly switch, driving left knee forward",
        "Alternate legs like running",
        "Keep hips down and core tight"
      ],
      "tricep-dips": [
        "Sit on edge of bench/chair, hands beside hips",
        "Slide forward, supporting weight on hands",
        "Lower body by bending elbows to 90 degrees",
        "Push back up to start",
        "Keep shoulders down, elbows pointing back"
      ],
      burpees: [
        "Start standing, then squat down",
        "Place hands on ground and jump feet back",
        "Perform a push-up",
        "Jump feet forward to hands",
        "Explosively jump up with arms overhead"
      ],
      "high-knees": [
        "Stand in place",
        "Drive right knee up toward chest",
        "Quickly switch to left knee",
        "Alternate knees rapidly",
        "Pump arms for momentum"
      ],
      "side-plank": [
        "Lie on side, stack feet, prop on forearm",
        "Elbow directly under shoulder",
        "Lift hips, forming straight line from head to feet",
        "Hold position without dropping hips",
        "Switch sides after set"
      ]
    };
    
    return instructions[exerciseId] || [
      "Follow the on-screen guidance",
      "Keep proper form throughout",
      "Listen to voice corrections",
      "Complete each rep with control",
      "Great job! Keep going"
    ];
  };

  const instructions = exercise ? getExerciseInstructions(exercise.id) : [];

  // Timer for instruction rotation
  useEffect(() => {
    if (!isRunning || isPaused || !showInstructions) return;
    
    const interval = setInterval(() => {
      setInstructionStep((prev) => (prev + 1) % instructions.length);
    }, 8000);
    
    return () => clearInterval(interval);
  }, [isRunning, isPaused, showInstructions, instructions.length]);

  // Continuous guidance timer
  useEffect(() => {
    if (!isRunning || isPaused || !continuousGuidance) return;
    
    const guidanceInterval = setInterval(() => {
      const randomInstruction = instructions[Math.floor(Math.random() * instructions.length)];
      speakInstruction(randomInstruction, 15000);
      setCurrentInstruction(randomInstruction);
      
      setTimeout(() => {
        setCurrentInstruction("");
      }, 5000);
    }, 15000);
    
    return () => clearInterval(guidanceInterval);
  }, [isRunning, isPaused, continuousGuidance, instructions]);

  // Timer
  useEffect(() => {
    if (!isRunning || isPaused) return;
    const interval = setInterval(() => setTimer((t) => t + 1), 1000);
    return () => clearInterval(interval);
  }, [isRunning, isPaused]);

  // Camera setup
  const startCamera = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { 
          facingMode: "user", 
          width: { ideal: 640 }, 
          height: { ideal: 480 } 
        },
      });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }
      setCameraError("");
      return true;
    } catch (err) {
      setCameraError("Camera access denied. Please allow camera access to use the workout feature.");
      return false;
    }
  }, []);

  // Initialize pose detector
  const initializePoseDetector = useCallback(async () => {
    if (isInitializing) return false;
    
    setIsInitializing(true);
    setDetectorError("");
    
    try {
      await initPoseDetector();
      setDetectorError("");
      return true;
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : "Failed to initialize pose detector";
      setDetectorError(errorMsg);
      return false;
    } finally {
      setIsInitializing(false);
    }
  }, [isInitializing]);

  // Initialize everything
  useEffect(() => {
    if (!exercise) return;
    let mounted = true;
    let retryTimeout: NodeJS.Timeout;

    const init = async () => {
      const cameraSuccess = await startCamera();
      if (!cameraSuccess) {
        if (mounted) setIsLoading(false);
        return;
      }

      const detectorSuccess = await initializePoseDetector();
      
      if (mounted) {
        setIsLoading(false);
        if (!detectorSuccess && retryCount < 3) {
          retryTimeout = setTimeout(() => {
            setRetryCount(prev => prev + 1);
          }, 2000);
        }
      }
    };

    init();

    return () => {
      mounted = false;
      clearTimeout(retryTimeout);
      cancelAnimationFrame(animFrameRef.current);
      if (videoRef.current?.srcObject) {
        (videoRef.current.srcObject as MediaStream).getTracks().forEach((t) => t.stop());
      }
      resetDetector();
      resetVoiceState();
    };
  }, [exercise, startCamera, initializePoseDetector, retryCount]);

  // Detection loop
  useEffect(() => {
    if (!isRunning || isPaused || !exercise || detectorError) return;
    let running = true;
    let lastEncouragement = 0;
    let lastTipTime = 0;
    let lastFormStatusTime = 0;
    let lastAngleCorrectionTime = 0;
    
    const tipCooldown = 4000;
    const formStatusCooldown = 5000;
    const angleCorrectionCooldown = 3000;

    const loop = async () => {
      if (!running || !videoRef.current || !canvasRef.current) return;
      
      const video = videoRef.current;
      const canvas = canvasRef.current;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      if (video.videoWidth > 0 && video.videoHeight > 0) {
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
      }
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      try {
        const poses = await detectPose(video, { flipHorizontal: true });
        
        if (poses.length > 0 && poses[0].keypoints?.length > 0) {
          const keypoints = poses[0].keypoints;
          const angles = calculateAngles(keypoints);
          const anglesMap = angles as unknown as Record<string, number>;

          const currentAngle = anglesMap[exercise.repJoint] ?? 180;
          const phaseIdx = currentAngle < (exercise.repAngleUp + exercise.repAngleDown) / 2 ? 1 : 0;
          const phase = exercise.phases[phaseIdx];
          
          const accuracy = calculateAccuracy(anglesMap, phase.targetAngles);
          const incorrectJoints = getIncorrectJoints(anglesMap, phase.targetAngles);

          const newState = updateRepState(
            repStateRef.current,
            currentAngle,
            exercise.repAngleUp,
            exercise.repAngleDown,
            accuracy
          );

          setLastAccuracy(accuracy);
          setRepState(newState);

          if (newState.count > repStateRef.current.count) {
            speakRepCount(newState.count);
            if (newState.count % 5 === 0 && Date.now() - lastEncouragement > 10000) {
              setTimeout(() => speakEncouragement(accuracy), 1000);
              lastEncouragement = Date.now();
            }
          }

          drawSkeleton(ctx, keypoints, incorrectJoints, canvas.width, canvas.height);

          const now = Date.now();

          if (incorrectJoints.size > 0 && now - lastTipTime > tipCooldown) {
            const mistake = exercise.mistakes.find((m) => incorrectJoints.has(m.joint));
            if (mistake) {
              setCurrentTip(mistake.tip);
              speakCorrection(mistake.tip, incorrectJoints);
              lastTipTime = now;
            }
          } else if (incorrectJoints.size === 0) {
            setCurrentTip("");
          }

          if (incorrectJoints.size === 0 && now - lastFormStatusTime > formStatusCooldown) {
            speakFormStatus(accuracy, incorrectJoints);
            lastFormStatusTime = now;
          }

          if (incorrectJoints.size > 0 && now - lastAngleCorrectionTime > angleCorrectionCooldown) {
            Object.entries(phase.targetAngles).forEach(([joint, targetAngle]) => {
              const currentAngle = anglesMap[joint];
              if (currentAngle && incorrectJoints.has(joint)) {
                speakAngleCorrection(joint, currentAngle, targetAngle);
                lastAngleCorrectionTime = now;
              }
            });
          }
        } else {
          ctx.fillStyle = "rgba(0,0,0,0.5)";
          ctx.fillRect(0, 0, canvas.width, canvas.height);
          ctx.fillStyle = "white";
          ctx.font = "20px Arial";
          ctx.textAlign = "center";
          ctx.fillText("No pose detected", canvas.width / 2, canvas.height / 2);
          
          if (Date.now() - lastTipTime > 8000) {
            speak("Please stand where camera can see you", 8000);
            lastTipTime = Date.now();
          }
        }
      } catch (error) {
        console.error("Detection loop error:", error);
      }

      animFrameRef.current = requestAnimationFrame(loop);
    };

    loop();
    return () => { 
      running = false; 
      if (animFrameRef.current) {
        cancelAnimationFrame(animFrameRef.current);
      }
    };
  }, [isRunning, isPaused, exercise, detectorError]);

  const handleStart = () => {
    console.log("Starting workout...");
    setIsRunning(true);
    setRepState(createRepState());
    setTimer(0);
    setCurrentTip("");
    setContinuousGuidance(true);
    resetVoiceState();
    
    speak(`Let's do ${exercise.name}. Get ready!`, 0, 'high');
    
    setTimeout(() => {
      if (instructions.length > 0) {
        speakInstruction(instructions[0], 0);
        setCurrentInstruction(instructions[0]);
      }
    }, 2000);
  };

  const handleStop = async () => {
    setIsRunning(false);
    setIsPaused(false);
    setContinuousGuidance(false);
    
    const avgAccuracy = repState.scores.length > 0
      ? repState.scores.reduce((a, b) => a + b, 0) / repState.scores.length
      : 0;

    speakSetComplete(repState.count, avgAccuracy);

    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (user && repState.count > 0) {
        await supabase.from("workout_sessions").insert({
          user_id: user.id,
          exercise_id: exerciseId || "",
          reps: repState.count,
          accuracy: Math.round(avgAccuracy * 100) / 100,
          duration: timer,
          per_rep_scores: repState.scores,
        });
      }
    } catch (error) {
      console.error("Failed to save workout:", error);
    }

    navigate("/results", {
      state: {
        exerciseId,
        reps: repState.count,
        accuracy: avgAccuracy,
        duration: timer,
        scores: repState.scores,
      },
    });
  };

  const handlePause = () => {
    setIsPaused(!isPaused);
    speak(isPaused ? "Resuming workout" : "Workout paused", 0);
  };

  const handleRetry = () => {
    setRetryCount(0);
    setDetectorError("");
    setCameraError("");
    setIsLoading(true);
    resetVoiceState();
  };

  const toggleVoice = () => {
    setVoiceOn(!voiceOn);
    setVoiceEnabled(!voiceOn);
    if (voiceOn) {
      window.speechSynthesis.cancel();
    } else {
      speak("Voice guidance enabled");
    }
  };

  const toggleInstructions = () => {
    setShowInstructions(!showInstructions);
  };

  const speakCurrentInstruction = () => {
    if (instructions.length > 0) {
      speak(instructions[instructionStep], 0, 'high');
    }
  };

  const formatTime = (s: number) => `${Math.floor(s / 60)}:${(s % 60).toString().padStart(2, "0")}`;

  if (!exercise) {
    return (
      <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center">
        <p className="text-muted-foreground">Exercise not found.</p>
      </div>
    );
  }

  return (
    <div className="flex h-[calc(100vh-4rem)] flex-col">
      {/* Top bar */}
      <div className="flex items-center justify-between border-b border-border bg-card px-4 py-2">
        <div className="flex items-center gap-3">
          <span className="text-2xl">{exercise.icon}</span>
          <h1 className="font-display text-lg font-bold">{exercise.name}</h1>
        </div>
        <div className="flex items-center gap-3">
          <Badge variant="outline" className="font-mono text-lg">
            {formatTime(timer)}
          </Badge>
          <Badge className="bg-primary text-primary-foreground font-mono text-lg">
            {repState.count} reps
          </Badge>
          <Badge 
            variant="outline" 
            className={`font-mono text-lg ${
              lastAccuracy > 0.8 ? 'text-green-500' : 
              lastAccuracy > 0.5 ? 'text-yellow-500' : 
              'text-red-500'
            }`}
          >
            {Math.round(repState.currentAccuracy)}%
          </Badge>
        </div>
        <div className="flex items-center gap-1">
          <Button variant="ghost" size="icon" onClick={toggleInstructions}>
            <Info className="h-4 w-4" />
          </Button>
          <Button variant="ghost" size="icon" onClick={toggleVoice}>
            {voiceOn ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
          </Button>
        </div>
      </div>

      {/* Split screen */}
      <div className={`flex flex-1 overflow-hidden ${isMobile ? "flex-col" : "flex-row"}`}>
        {/* Camera feed */}
        <div className="relative flex-1 bg-muted">
          {cameraError ? (
            <div className="flex h-full items-center justify-center p-4 text-center">
              <div>
                <Camera className="mx-auto mb-4 h-12 w-12 text-muted-foreground" />
                <p className="text-muted-foreground">{cameraError}</p>
                <Button onClick={handleRetry} className="mt-4" variant="outline">
                  <RefreshCw className="mr-2 h-4 w-4" /> Retry
                </Button>
              </div>
            </div>
          ) : detectorError ? (
            <div className="flex h-full items-center justify-center p-4 text-center">
              <div>
                <div className="mx-auto mb-4 h-12 w-12 text-muted-foreground">⚠️</div>
                <p className="text-muted-foreground">Failed to load pose detection: {detectorError}</p>
                <Button onClick={handleRetry} className="mt-4" variant="outline">
                  <RefreshCw className="mr-2 h-4 w-4" /> Retry
                </Button>
              </div>
            </div>
          ) : (
            <>
              <video
                ref={videoRef}
                className="h-full w-full object-cover"
                playsInline
                muted
                style={{ transform: "scaleX(-1)" }}
              />
              <canvas
                ref={canvasRef}
                className="absolute inset-0 h-full w-full object-cover"
                style={{ transform: "scaleX(-1)" }}
              />
              {isLoading && (
                <div className="absolute inset-0 flex items-center justify-center bg-background/80">
                  <div className="text-center">
                    <div className="mx-auto mb-4 h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
                    <p className="text-muted-foreground">
                      {isInitializing ? "Loading pose detection model..." : "Starting camera..."}
                    </p>
                  </div>
                </div>
              )}
              
              <AnimatePresence>
                {currentInstruction && showInstructions && (
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -20 }}
                    className="absolute left-4 right-4 top-4 rounded-lg bg-primary/90 p-3 text-center text-sm font-medium text-white backdrop-blur shadow-lg"
                  >
                    <div className="flex items-center justify-between">
                      <span>📋 {currentInstruction}</span>
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        className="h-6 w-6 text-white hover:bg-white/20"
                        onClick={speakCurrentInstruction}
                      >
                        <Volume2 className="h-3 w-3" />
                      </Button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {currentTip && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="absolute bottom-4 left-4 right-4 rounded-lg bg-error/90 p-3 text-center text-sm font-medium text-white backdrop-blur shadow-lg"
                >
                  ⚠️ {currentTip}
                </motion.div>
              )}
            </>
          )}
        </div>

        {/* Reference panel */}
        <div className="flex flex-1 flex-col items-center justify-start overflow-y-auto border-l border-border bg-card p-6">
          <div className="w-full max-w-md text-center">
            <div className="mb-4 text-7xl">{exercise.icon}</div>
            <h2 className="mb-2 font-display text-2xl font-bold">{exercise.name}</h2>
            <p className="mb-4 text-sm text-muted-foreground">{exercise.description}</p>
            
            <div className="mb-6 flex flex-wrap justify-center gap-2">
              {exercise.targetMuscles.map((m) => (
                <Badge key={m} variant="secondary" className="px-3 py-1">{m}</Badge>
              ))}
            </div>

            <div className="mb-6 rounded-lg border border-border bg-muted p-4">
              <p className="text-xs text-muted-foreground">Current Phase</p>
              <p className="font-display text-xl font-bold capitalize">
                {repState.phase === "idle" ? "Ready" : repState.phase}
              </p>
              <div className="mt-2 h-2 w-full rounded-full bg-muted-foreground/20">
                <div 
                  className="h-2 rounded-full bg-primary transition-all"
                  style={{ 
                    width: `${Math.min(100, (repState.currentAccuracy || 0) * 100)}%` 
                  }}
                />
              </div>
            </div>

            {showInstructions && (
              <div className="rounded-lg border border-border bg-muted/50 p-4 text-left">
                <div className="mb-3 flex items-center justify-between">
                  <h3 className="font-medium">📋 Step-by-Step Guide</h3>
                  <Badge variant="outline">{instructionStep + 1}/{instructions.length}</Badge>
                </div>
                <div className="space-y-2">
                  {instructions.map((step, idx) => (
                    <motion.div
                      key={idx}
                      className={`flex items-start gap-2 rounded p-2 text-sm ${
                        idx === instructionStep ? 'bg-primary/10 border border-primary/30' : ''
                      }`}
                      animate={idx === instructionStep ? { scale: 1.02 } : {}}
                    >
                      <span className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-xs ${
                        idx === instructionStep ? 'bg-primary text-white' : 'bg-muted-foreground/20'
                      }`}>
                        {idx + 1}
                      </span>
                      <span className={idx === instructionStep ? 'font-medium' : 'text-muted-foreground'}>
                        {step}
                      </span>
                    </motion.div>
                  ))}
                </div>
              </div>
            )}

            <div className="mt-6 rounded-lg bg-primary/5 p-4 text-left">
              <p className="mb-2 text-sm font-medium text-foreground">🔊 Voice Feedback Active:</p>
              <ul className="space-y-1 text-xs text-muted-foreground">
                <li className="flex items-center gap-2">
                  <span className="h-1 w-1 rounded-full bg-green-500" />
                  Continuous voice guidance
                </li>
                <li className="flex items-center gap-2">
                  <span className="h-1 w-1 rounded-full bg-green-500" />
                  Real-time form corrections
                </li>
                <li className="flex items-center gap-2">
                  <span className="h-1 w-1 rounded-full bg-green-500" />
                  Rep counting
                </li>
                <li className="flex items-center gap-2">
                  <span className="h-1 w-1 rounded-full bg-green-500" />
                  Encouragement & tips
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>

      {/* Controls */}
      <div className="flex items-center justify-center gap-3 border-t border-border bg-card p-4">
        {!isRunning ? (
          <Button 
            size="lg" 
            className="gap-2 glow-primary" 
            onClick={handleStart}
            disabled={false}
          >
            <Play className="h-5 w-5" /> Start Workout
          </Button>
        ) : (
          <>
            <Button size="lg" variant="outline" className="gap-2" onClick={handlePause}>
              {isPaused ? <Play className="h-5 w-5" /> : <Pause className="h-5 w-5" />}
              {isPaused ? "Resume" : "Pause"}
            </Button>
            <Button size="lg" variant="destructive" className="gap-2" onClick={handleStop}>
              <Square className="h-5 w-5" /> End Workout
            </Button>
          </>
        )}
      </div>
    </div>
  );
}