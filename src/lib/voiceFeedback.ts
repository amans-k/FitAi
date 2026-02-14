let voiceEnabled = true;
let lastSpoken = "";
let lastSpokenTime = 0;
let lastCorrectionTime = 0;
let correctionCooldown = 4000; // 4 seconds between corrections
let encouragementCooldown = 15000; // 15 seconds between encouragements

// Store last spoken correction to avoid repetition
let lastCorrectionText = "";
let lastCorrectionCount = 0;

export function setVoiceEnabled(enabled: boolean) {
  voiceEnabled = enabled;
  if (!enabled) {
    window.speechSynthesis.cancel();
  }
}

export function speak(text: string, throttleMs = 3000, priority: 'normal' | 'high' = 'normal') {
  if (!voiceEnabled) return;
  
  const now = Date.now();
  
  // High priority messages (corrections) can override throttle
  if (priority === 'normal') {
    if (text === lastSpoken && now - lastSpokenTime < throttleMs) return;
  }

  // Cancel previous speech for high priority messages
  if (priority === 'high') {
    window.speechSynthesis.cancel();
  }

  const utterance = new SpeechSynthesisUtterance(text);
  
  // Use different voices for different message types
  const voices = window.speechSynthesis.getVoices();
  const femaleVoice = voices.find(v => v.name.includes('Female') || v.name.includes('Google UK'));
  
  if (femaleVoice) {
    utterance.voice = femaleVoice;
  }
  
  utterance.rate = priority === 'high' ? 1.0 : 1.1; // Slower for corrections
  utterance.pitch = priority === 'high' ? 1.1 : 1.0;
  utterance.volume = 0.9;
  
  window.speechSynthesis.speak(utterance);
  lastSpoken = text;
  lastSpokenTime = now;
}

export function speakRepCount(count: number) {
  speak(`${count}`, 500);
}

// ✅ NEW: Instruction voice
export function speakInstruction(text: string, throttleMs = 15000) {
  if (!voiceEnabled) return;
  
  const now = Date.now();
  
  // Don't repeat same instruction too often
  if (text === lastSpoken && now - lastSpokenTime < throttleMs) return;

  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  
  // Use a clear, instructional voice
  const voices = window.speechSynthesis.getVoices();
  const instructionalVoice = voices.find(v => 
    v.name.includes('Google UK') || v.name.includes('Female')
  );
  
  if (instructionalVoice) {
    utterance.voice = instructionalVoice;
  }
  
  utterance.rate = 0.95; // Slightly slower for instructions
  utterance.pitch = 1.0;
  utterance.volume = 0.9;
  
  window.speechSynthesis.speak(utterance);
  lastSpoken = text;
  lastSpokenTime = now;
}

// Real-time form correction feedback
export function speakCorrection(tip: string, incorrectJoints?: Set<string>) {
  const now = Date.now();
  
  // Don't repeat same correction too often
  if (tip === lastCorrectionText && now - lastCorrectionTime < correctionCooldown) {
    lastCorrectionCount++;
    
    // If same correction repeated 3 times, give stronger feedback
    if (lastCorrectionCount >= 3) {
      const strongerTip = getStrongerFeedback(tip);
      speak(strongerTip, 0, 'high');
      lastCorrectionCount = 0;
      lastCorrectionTime = now;
    }
    return;
  }

  // New correction
  lastCorrectionText = tip;
  lastCorrectionCount = 1;
  lastCorrectionTime = now;
  
  // Add joint-specific feedback
  if (incorrectJoints && incorrectJoints.size > 0) {
    const jointFeedback = getJointSpecificFeedback(incorrectJoints);
    speak(`${tip} ${jointFeedback}`, 0, 'high');
  } else {
    speak(tip, 0, 'high');
  }
}

// Get stronger feedback for repeated mistakes
function getStrongerFeedback(originalTip: string): string {
  const strongPhrases = [
    `Focus! ${originalTip}`,
    `Watch your form! ${originalTip}`,
    `Correct your position! ${originalTip}`,
    `Slow down! ${originalTip}`,
  ];
  return strongPhrases[Math.floor(Math.random() * strongPhrases.length)];
}

// Joint-specific feedback
function getJointSpecificFeedback(joints: Set<string>): string {
  const jointNames = Array.from(joints).map(j => {
    const jointMap: Record<string, string> = {
      leftElbow: "left elbow",
      rightElbow: "right elbow",
      leftKnee: "left knee",
      rightKnee: "right knee",
      leftHip: "left hip",
      rightHip: "right hip",
      leftShoulder: "left shoulder",
      rightShoulder: "right shoulder",
    };
    return jointMap[j] || j;
  });

  if (jointNames.length === 1) {
    return `Pay attention to your ${jointNames[0]}.`;
  } else if (jointNames.length === 2) {
    return `Watch your ${jointNames[0]} and ${jointNames[1]}.`;
  } else {
    return `Check your overall form.`;
  }
}

// Live form status updates
export function speakFormStatus(accuracy: number, incorrectJoints: Set<string>) {
  const now = Date.now();
  
  // Don't spam status updates
  if (now - lastCorrectionTime < 2000) return;
  
  if (accuracy > 0.8) {
    // Good form - occasional encouragement
    if (Math.random() < 0.3) { // 30% chance
      speak("Looking good!", 10000);
    }
  } else if (accuracy > 0.5) {
    // Average form - gentle reminders
    if (incorrectJoints.size > 0 && Math.random() < 0.4) {
      const mainJoint = Array.from(incorrectJoints)[0];
      const tip = getTipForJoint(mainJoint);
      speak(tip, 8000);
    }
  } else {
    // Poor form - immediate correction
    if (incorrectJoints.size > 0) {
      const mainJoint = Array.from(incorrectJoints)[0];
      const tip = getUrgentTipForJoint(mainJoint);
      speak(tip, 3000, 'high');
    }
  }
  
  lastCorrectionTime = now;
}

// Joint-specific tips
function getTipForJoint(joint: string): string {
  const tips: Record<string, string> = {
    leftElbow: "Keep your left elbow steady",
    rightElbow: "Keep your right elbow steady",
    leftKnee: "Align your left knee properly",
    rightKnee: "Align your right knee properly",
    leftHip: "Don't let your left hip sag",
    rightHip: "Don't let your right hip sag",
    leftShoulder: "Keep your left shoulder down",
    rightShoulder: "Keep your right shoulder down",
  };
  return tips[joint] || "Check your form";
}

function getUrgentTipForJoint(joint: string): string {
  const urgentTips: Record<string, string> = {
    leftElbow: "Fix your left elbow position now",
    rightElbow: "Fix your right elbow position now",
    leftKnee: "Correct your left knee immediately",
    rightKnee: "Correct your right knee immediately",
    leftHip: "Your left hip is too low, lift it up",
    rightHip: "Your right hip is too low, lift it up",
    leftShoulder: "Drop your left shoulder",
    rightShoulder: "Drop your right shoulder",
  };
  return urgentTips[joint] || "Correct your form immediately";
}

// Encouragement with progress tracking
export function speakEncouragement(progress?: number) {
  const now = Date.now();
  if (now - lastSpokenTime < encouragementCooldown) return;
  
  let phrases: string[];
  
  if (progress && progress > 0.7) {
    phrases = [
      "Excellent form! You're doing great!",
      "Perfect! Keep it up!",
      "That's it! Great control!",
    ];
  } else if (progress && progress > 0.4) {
    phrases = [
      "Good! Stay focused on your form.",
      "You're getting there, keep going!",
      "Nice work, stay consistent.",
    ];
  } else {
    phrases = [
      "Keep going, you can do it!",
      "Stay with it, focus on form.",
      "Don't give up, you're improving!",
    ];
  }
  
  speak(phrases[Math.floor(Math.random() * phrases.length)], encouragementCooldown);
}

export function speakSetComplete(reps: number, accuracy: number) {
  let quality = "";
  if (accuracy > 0.8) quality = "excellent";
  else if (accuracy > 0.6) quality = "good";
  else quality = "keep practicing";
  
  speak(`Set complete! ${reps} reps with ${quality} form. ${Math.round(accuracy * 100)} percent accuracy.`);
}

// Countdown with form reminders
export function speakCountdown(seconds: number) {
  if (seconds <= 3) {
    speak(seconds.toString(), 0, 'high');
  }
}

// Real-time angle feedback
export function speakAngleCorrection(joint: string, currentAngle: number, targetAngle: number) {
  const diff = Math.abs(currentAngle - targetAngle);
  
  if (diff > 30) {
    speak(`Your ${joint} is way off. ${getDirectionHint(joint, currentAngle, targetAngle)}`, 0, 'high');
  } else if (diff > 15) {
    speak(`Adjust your ${joint} slightly.`, 4000);
  }
}

function getDirectionHint(joint: string, current: number, target: number): string {
  if (current < target) {
    return `Bend more.`;
  } else {
    return `Straighten a bit.`;
  }
}

// Reset function for new exercises
export function resetVoiceState() {
  lastSpoken = "";
  lastSpokenTime = 0;
  lastCorrectionTime = 0;
  lastCorrectionText = "";
  lastCorrectionCount = 0;
  window.speechSynthesis.cancel();
}