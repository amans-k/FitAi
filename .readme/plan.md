

# AI Fitness Trainer — Implementation Plan

## Overview
A real-time AI-powered fitness trainer that uses your camera to detect body pose, count reps, check form accuracy, and guide you with voice feedback — all running in the browser.

---

## Layout: Split-Screen Design

- **Left panel**: Live camera feed with a skeleton overlay drawn on detected joints, showing joint angles and color-coded highlights (green = correct, red = incorrect)
- **Right panel**: Pre-recorded reference video of the correct exercise form, synced to the user's current exercise phase (e.g., "down" or "up" in a squat)
- On mobile, panels stack vertically (camera on top, reference below)

---

## Core Features

### 1. Real-Time Pose Detection (TensorFlow.js)
- Uses MoveNet or BlazePose running entirely in the browser
- Draws skeleton overlay on the camera feed with joint connections
- Calculates joint angles (knees, elbows, hips, shoulders) for form analysis

### 2. Exercise Library (5+ exercises to start)
- **Squats**, **Push-ups**, **Lunges**, **Bicep Curls**, **Shoulder Press**
- Each exercise includes: reference video, target joint angles, rep detection logic, and common mistake definitions
- Exercise selection screen with cards showing difficulty, target muscles, and a preview

### 3. Form Detection & Correction
- Compares user's joint angles against ideal ranges for each exercise phase
- Highlights incorrect joints in red on the skeleton overlay
- Displays on-screen correction tips (e.g., "Keep your back straight", "Knees shouldn't go past toes")

### 4. Rep Counter & Accuracy Score
- Automatically counts reps by detecting exercise phase transitions (e.g., squat down → squat up)
- Shows a live accuracy percentage based on how close joint angles match the ideal form
- Displays per-rep score breakdown after each set

### 5. Voice Feedback
- Uses browser Speech Synthesis API for spoken cues
- Announces rep count, form corrections, encouragement, and set completion
- Can be toggled on/off

### 6. Progress Tracking Dashboard
- Charts showing workout history, total reps over time, and accuracy trends
- Per-exercise breakdown with best scores
- Streak tracking and workout calendar

---

## User Accounts & Backend (Supabase)

- **Authentication**: Email/password sign-up and login
- **Database tables**: User profiles, workout sessions (exercise, reps, accuracy, duration, date), and exercise definitions
- **Row-Level Security**: Users can only access their own data
- Reference exercise videos stored in Supabase Storage

---

## UI & Design

- **Dark/light mode** toggle with a modern fitness aesthetic
- Clean, minimal interface — focus stays on the camera and exercise
- Top bar with exercise name, timer, rep count, and accuracy
- Responsive layout: split-screen on desktop, stacked on mobile
- Smooth animations and transitions between screens

---

## Pages & Navigation

1. **Landing / Home** — App intro with "Start Workout" CTA
2. **Auth pages** — Login and Sign Up
3. **Exercise Selection** — Browse and pick an exercise
4. **Workout Session** — The split-screen workout view (core experience)
5. **Results Summary** — Post-workout stats for the completed set
6. **Dashboard** — Historical progress charts and stats
7. **Settings** — Profile, dark/light mode, voice on/off

---

## Technical Approach

- TensorFlow.js with MoveNet model loaded client-side
- Canvas overlay on the video element for skeleton drawing
- Reference videos served from Supabase Storage
- Recharts for progress dashboard charts
- React Router for page navigation
- Fully typed TypeScript components

