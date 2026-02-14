import { useLocation, useNavigate } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { getExerciseById } from "@/lib/exercises";
import { formatTime, calculateCalories } from "@/lib/utils";
import { Trophy, RotateCcw, Home, Target, Activity, Flame } from "lucide-react";
import { motion } from "framer-motion";
import { LineChart, Line, XAxis, YAxis, ResponsiveContainer, Area, AreaChart } from "recharts";

export default function Results() {
  const location = useLocation();
  const navigate = useNavigate();
  const { exerciseId, reps, accuracy, duration, scores } = location.state || {};

  const exercise = getExerciseById(exerciseId);
  const calories = calculateCalories(reps, exerciseId);

  if (!exercise) {
    return (
      <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center">
        <p className="text-muted-foreground">No workout data found.</p>
      </div>
    );
  }

  const chartData = scores.map((score: number, i: number) => ({
    rep: i + 1,
    accuracy: score * 100,
  }));

  const getAccuracyColor = (acc: number) => {
    if (acc > 0.8) return "text-green-500";
    if (acc > 0.6) return "text-yellow-500";
    return "text-red-500";
  };

  const getAccuracyText = (acc: number) => {
    if (acc > 0.8) return "Excellent!";
    if (acc > 0.6) return "Good!";
    if (acc > 0.4) return "Keep Practicing";
    return "Needs Improvement";
  };

  return (
    <div className="container mx-auto max-w-4xl px-4 py-8">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center"
      >
        <div className="mb-6 text-7xl">{exercise.icon}</div>
        <h1 className="mb-2 font-display text-3xl font-bold">Workout Complete! 🎉</h1>
        <p className="mb-8 text-muted-foreground">{exercise.name}</p>
      </motion.div>

      {/* Stats Grid */}
      <div className="mb-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard
          icon={Activity}
          label="Total Reps"
          value={reps}
          subtitle="repetitions"
        />
        <StatCard
          icon={Target}
          label="Accuracy"
          value={`${Math.round(accuracy * 100)}%`}
          subtitle={getAccuracyText(accuracy)}
          color={getAccuracyColor(accuracy)}
        />
        <StatCard
          icon={Flame}
          label="Calories"
          value={calories}
          subtitle="kcal burned"
        />
        <StatCard
          icon={Trophy}
          label="Duration"
          value={formatTime(duration)}
          subtitle="total time"
        />
      </div>

      {/* Accuracy Chart */}
      {scores.length > 1 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <Card className="mb-8">
            <CardHeader>
              <CardTitle className="font-display">Rep-by-Rep Accuracy</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-[200px]">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={chartData}>
                    <defs>
                      <linearGradient id="accuracyGradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3}/>
                        <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <XAxis dataKey="rep" />
                    <YAxis domain={[0, 100]} />
                    <Area
                      type="monotone"
                      dataKey="accuracy"
                      stroke="hsl(var(--primary))"
                      fill="url(#accuracyGradient)"
                      strokeWidth={2}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      )}

      {/* Feedback */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
      >
        <Card className="mb-8 border-primary/20 bg-primary/5">
          <CardContent className="pt-6 text-center">
            <p className="mb-2 text-lg">
              {accuracy > 0.8 ? "🏆 Amazing form!" :
               accuracy > 0.6 ? "💪 Great work!" :
               "🎯 Keep practicing!"}
            </p>
            <p className="text-sm text-muted-foreground">
              {accuracy > 0.8 ? "You're a pro! Ready for advanced exercises." :
               accuracy > 0.6 ? "Good progress! Try to improve accuracy." :
               "Don't worry! Every rep makes you stronger."}
            </p>
          </CardContent>
        </Card>
      </motion.div>

      {/* Action Buttons */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="flex flex-col gap-3 sm:flex-row sm:justify-center"
      >
        <Button size="lg" variant="default" className="gap-2" onClick={() => navigate(`/workout/${exerciseId}`)}>
          <RotateCcw className="h-4 w-4" /> Do Again
        </Button>
        <Button size="lg" variant="outline" className="gap-2" onClick={() => navigate("/exercises")}>
          <Home className="h-4 w-4" /> More Exercises
        </Button>
        <Button size="lg" variant="ghost" className="gap-2" onClick={() => navigate("/dashboard")}>
          <Activity className="h-4 w-4" /> View Progress
        </Button>
      </motion.div>
    </div>
  );
}

function StatCard({ icon: Icon, label, value, subtitle, color = "" }: any) {
  return (
    <Card>
      <CardContent className="pt-6">
        <div className="flex items-center gap-3">
          <div className="rounded-lg bg-primary/10 p-2">
            <Icon className="h-5 w-5 text-primary" />
          </div>
          <div>
            <p className={`font-display text-2xl font-bold ${color}`}>{value}</p>
            <p className="text-xs text-muted-foreground">{label}</p>
            <p className="text-xs text-muted-foreground/70">{subtitle}</p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}