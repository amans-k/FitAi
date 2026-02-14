import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { exercises } from "@/lib/exercises";
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart";
import { BarChart, Bar, XAxis, YAxis, LineChart, Line, ResponsiveContainer, PieChart, Pie, Cell, Tooltip } from "recharts";
import { Activity, Flame, Target, Trophy, Zap, Clock, CheckCircle, XCircle, TrendingUp } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

interface Session {
  id: string;
  exercise_id: string;
  reps: number;
  accuracy: number;
  duration: number;
  created_at: string;
  calories?: number;
  status?: 'complete' | 'incomplete';
}

export default function Dashboard() {
  const [sessions, setSessions] = useState<Session[]>([]);
  const [loading, setLoading] = useState(true);
  const [realtimeUpdate, setRealtimeUpdate] = useState(false);
  const [lastUpdate, setLastUpdate] = useState<Date>(new Date());
  const [totalCalories, setTotalCalories] = useState(0);
  const [completedWorkouts, setCompletedWorkouts] = useState(0);
  const [incompleteWorkouts, setIncompleteWorkouts] = useState(0);

  // Calculate calories based on exercise and reps
  const calculateCalories = (exerciseId: string, reps: number): number => {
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
    
    return Math.round(reps * (caloriesPerRep[exerciseId] || 0.3));
  };

  // Determine if workout is complete based on reps and accuracy
  const isWorkoutComplete = (session: Session): boolean => {
    return session.reps >= 5 && session.accuracy > 50;
  };

  // Fetch initial data
  useEffect(() => {
    const fetchSessions = async () => {
      const { data, error } = await supabase
        .from("workout_sessions")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(100);
      
      if (error) {
        console.error("Error fetching sessions:", error);
        setLoading(false);
        return;
      }

      const sessionsWithMeta = (data as Session[] ?? []).map(session => ({
        ...session,
        calories: calculateCalories(session.exercise_id, session.reps),
        status: isWorkoutComplete(session) ? 'complete' : 'incomplete'
      }));
      
      setSessions(sessionsWithMeta);
      
      const totalCals = sessionsWithMeta.reduce((acc, s) => acc + (s.calories || 0), 0);
      const completed = sessionsWithMeta.filter(s => s.status === 'complete').length;
      const incomplete = sessionsWithMeta.filter(s => s.status === 'incomplete').length;
      
      setTotalCalories(totalCals);
      setCompletedWorkouts(completed);
      setIncompleteWorkouts(incomplete);
      
      setLoading(false);
    };
    fetchSessions();

    const subscription = supabase
      .channel('workout_sessions_changes')
      .on(
        'postgres_changes',
        { 
          event: 'INSERT', 
          schema: 'public', 
          table: 'workout_sessions' 
        },
        (payload) => {
          console.log('New workout added:', payload);
          
          const newSession = payload.new as Session;
          const enhancedSession = {
            ...newSession,
            calories: calculateCalories(newSession.exercise_id, newSession.reps),
            status: isWorkoutComplete(newSession) ? 'complete' : 'incomplete'
          };
          
          setSessions(prev => {
            const updated = [enhancedSession, ...prev].slice(0, 100);
            
            const totalCals = updated.reduce((acc, s) => acc + (s.calories || 0), 0);
            const completed = updated.filter(s => s.status === 'complete').length;
            const incomplete = updated.filter(s => s.status === 'incomplete').length;
            
            setTotalCalories(totalCals);
            setCompletedWorkouts(completed);
            setIncompleteWorkouts(incomplete);
            
            return updated;
          });
          
          setRealtimeUpdate(true);
          setLastUpdate(new Date());
          setTimeout(() => setRealtimeUpdate(false), 2000);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(subscription);
    };
  }, []);

  // Calculate stats
  const totalWorkouts = sessions.length;
  const totalReps = sessions.reduce((a, s) => a + s.reps, 0);
  const totalDuration = sessions.reduce((a, s) => a + s.duration, 0);
  const avgAccuracy = sessions.length > 0 
    ? Math.round(sessions.reduce((a, s) => a + Number(s.accuracy), 0) / sessions.length) 
    : 0;

  const last7Days = sessions.slice(0, 7);
  const recentAvgAccuracy = last7Days.length > 0 
    ? Math.round(last7Days.reduce((a, s) => a + Number(s.accuracy), 0) / last7Days.length)
    : 0;
  
  const bestSession = sessions.length > 0 
    ? sessions.reduce((best, current) => 
        (current.accuracy > best.accuracy) ? current : best
      )
    : null;

  const completionRate = totalWorkouts > 0 
    ? Math.round((completedWorkouts / totalWorkouts) * 100) 
    : 0;

  // Calories per day chart
  const caloriesPerDay = sessions.reduce<Record<string, number>>((acc, s) => {
    const date = new Date(s.created_at).toLocaleDateString('en-US', { 
      month: 'short', 
      day: 'numeric' 
    });
    acc[date] = (acc[date] || 0) + (s.calories || 0);
    return acc;
  }, {});

  const caloriesChartData = Object.entries(caloriesPerDay)
    .map(([date, calories]) => ({ date, calories }))
    .reverse()
    .slice(-7);

  // Pie chart data for completion status
  const completionData = [
    { name: 'Completed', value: completedWorkouts, color: '#10b981' },
    { name: 'Incomplete', value: incompleteWorkouts, color: '#ef4444' }
  ];

  // Chart data: reps per day
  const dailyData = sessions.reduce<Record<string, { date: string; reps: number; accuracy: number; count: number; calories: number }>>((acc, s) => {
    const date = new Date(s.created_at).toLocaleDateString('en-US', { 
      month: 'short', 
      day: 'numeric' 
    });
    if (!acc[date]) acc[date] = { date, reps: 0, accuracy: 0, count: 0, calories: 0 };
    acc[date].reps += s.reps;
    acc[date].accuracy += Number(s.accuracy);
    acc[date].count += 1;
    acc[date].calories += s.calories || 0;
    return acc;
  }, {});

  const chartData = Object.values(dailyData)
    .map((d) => ({ 
      ...d, 
      accuracy: Math.round(d.accuracy / d.count),
      calories: d.calories 
    }))
    .reverse()
    .slice(-14);

  const chartConfig = {
    reps: { label: "Reps", color: "hsl(var(--primary))" },
    accuracy: { label: "Accuracy %", color: "hsl(var(--accent))" },
    calories: { label: "Calories", color: "hsl(var(--warning))" },
  };

  const getExerciseIcon = (exerciseId: string) => {
    const ex = exercises.find(e => e.id === exerciseId);
    return ex?.icon ?? "🏋️";
  };

  const getExerciseName = (exerciseId: string) => {
    const ex = exercises.find(e => e.id === exerciseId);
    return ex?.name ?? exerciseId;
  };

  if (loading) {
    return (
      <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Header with real-time indicator */}
      <div className="mb-8 flex items-center justify-between">
        <h1 className="font-display text-3xl font-bold">Your Progress</h1>
        {realtimeUpdate && (
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0 }}
            className="flex items-center gap-2 rounded-full bg-primary/10 px-4 py-2 text-primary"
          >
            <Zap className="h-4 w-4 animate-pulse" />
            <span className="text-sm font-medium">New workout added!</span>
          </motion.div>
        )}
      </div>

      {/* Stats Cards */}
      <div className="mb-8 grid grid-cols-2 gap-4 lg:grid-cols-3 xl:grid-cols-6">
        <StatCard 
          icon={Activity} 
          label="Total Workouts" 
          value={totalWorkouts}
          change={sessions.length > 0 ? `+${last7Days.length} this week` : undefined}
        />
        <StatCard 
          icon={Flame} 
          label="Total Reps" 
          value={totalReps.toLocaleString()}
          change={sessions.length > 0 ? `+${last7Days.reduce((a, s) => a + s.reps, 0)} this week` : undefined}
        />
        <StatCard 
          icon={Target} 
          label="Avg Accuracy" 
          value={`${avgAccuracy}%`}
          change={recentAvgAccuracy > 0 ? `${recentAvgAccuracy}% recent` : undefined}
          color={avgAccuracy > 80 ? 'text-green-500' : avgAccuracy > 60 ? 'text-yellow-500' : 'text-red-500'}
        />
        <StatCard 
          icon={Clock} 
          label="Total Time" 
          value={`${Math.round(totalDuration / 60)}m`}
          change={sessions.length > 0 ? `Best: ${Math.round(bestSession?.accuracy || 0)}%` : undefined}
        />
        <StatCard 
          icon={Flame} 
          label="Calories Burned" 
          value={totalCalories.toLocaleString()}
          change={`🔥 ${caloriesChartData.length > 0 ? caloriesChartData[caloriesChartData.length-1]?.calories || 0 : 0} today`}
          color="text-orange-500"
        />
        <StatCard 
          icon={TrendingUp} 
          label="Completion Rate" 
          value={`${completionRate}%`}
          change={`${completedWorkouts} completed, ${incompleteWorkouts} incomplete`}
          color={completionRate > 70 ? 'text-green-500' : completionRate > 40 ? 'text-yellow-500' : 'text-red-500'}
        />
      </div>

      {/* Charts Grid */}
      <div className="mb-8 grid gap-6 lg:grid-cols-2">
        {/* Reps Over Time */}
        <Card className="overflow-hidden">
          <CardHeader>
            <CardTitle className="font-display">Reps Over Time</CardTitle>
          </CardHeader>
          <CardContent>
            <ChartContainer config={chartConfig} className="h-[250px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData}>
                  <XAxis dataKey="date" tick={{ fontSize: 12 }} />
                  <YAxis />
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <Bar 
                    dataKey="reps" 
                    fill="var(--color-reps)" 
                    radius={[4, 4, 0, 0]}
                    animationDuration={500}
                  />
                </BarChart>
              </ResponsiveContainer>
            </ChartContainer>
          </CardContent>
        </Card>

        {/* Calories Per Day */}
        <Card className="overflow-hidden">
          <CardHeader>
            <CardTitle className="font-display">Calories Per Day</CardTitle>
          </CardHeader>
          <CardContent>
            <ChartContainer config={chartConfig} className="h-[250px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={caloriesChartData}>
                  <XAxis dataKey="date" tick={{ fontSize: 12 }} />
                  <YAxis />
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <Bar 
                    dataKey="calories" 
                    fill="var(--color-calories)" 
                    radius={[4, 4, 0, 0]}
                    animationDuration={500}
                  />
                </BarChart>
              </ResponsiveContainer>
            </ChartContainer>
          </CardContent>
        </Card>

        {/* Accuracy Trend */}
        <Card className="overflow-hidden">
          <CardHeader>
            <CardTitle className="font-display">Accuracy Trend</CardTitle>
          </CardHeader>
          <CardContent>
            <ChartContainer config={chartConfig} className="h-[250px]">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData}>
                  <XAxis dataKey="date" tick={{ fontSize: 12 }} />
                  <YAxis domain={[0, 100]} />
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <Line 
                    type="monotone" 
                    dataKey="accuracy" 
                    stroke="var(--color-accuracy)" 
                    strokeWidth={2} 
                    dot={{ r: 4 }}
                    activeDot={{ r: 6 }}
                    animationDuration={500}
                  />
                </LineChart>
              </ResponsiveContainer>
            </ChartContainer>
          </CardContent>
        </Card>

        {/* Completion Status Pie Chart */}
        <Card className="overflow-hidden">
          <CardHeader>
            <CardTitle className="font-display">Workout Completion</CardTitle>
          </CardHeader>
          <CardContent>
            <ChartContainer config={chartConfig} className="h-[250px]">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={completionData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="value"
                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  >
                    {completionData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  {/* ✅ Fixed: Use recharts Tooltip instead of ChartTooltip for PieChart */}
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </ChartContainer>
            <div className="mt-4 flex justify-center gap-4">
              <div className="flex items-center gap-2">
                <div className="h-3 w-3 rounded-full bg-green-500" />
                <span className="text-sm">Completed ({completedWorkouts})</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="h-3 w-3 rounded-full bg-red-500" />
                <span className="text-sm">Incomplete ({incompleteWorkouts})</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recent Workouts */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="font-display">Recent Workouts</CardTitle>
          <Badge variant="outline" className="text-xs">
            Last updated: {lastUpdate.toLocaleTimeString()}
          </Badge>
        </CardHeader>
        <CardContent>
          {sessions.length === 0 ? (
            <p className="text-center text-muted-foreground">No workouts yet. Start your first exercise!</p>
          ) : (
            <div className="space-y-3">
              <AnimatePresence>
                {sessions.slice(0, 10).map((s, index) => (
                  <motion.div
                    key={s.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, x: -100 }}
                    transition={{ delay: index * 0.05 }}
                    className={`flex items-center justify-between rounded-lg border border-border p-3 transition-colors ${
                      index === 0 && realtimeUpdate ? 'bg-primary/5 border-primary/30' : ''
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <span className="text-2xl">{getExerciseIcon(s.exercise_id)}</span>
                      <div>
                        <div className="flex items-center gap-2">
                          <p className="font-medium">{getExerciseName(s.exercise_id)}</p>
                          {s.status === 'complete' ? (
                            <CheckCircle className="h-4 w-4 text-green-500" />
                          ) : (
                            <XCircle className="h-4 w-4 text-red-500" />
                          )}
                        </div>
                        <p className="text-xs text-muted-foreground">
                          {new Date(s.created_at).toLocaleDateString('en-US', { 
                            month: 'short', 
                            day: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit'
                          })}
                        </p>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Badge variant="secondary" className="gap-1">
                        <Flame className="h-3 w-3" />
                        {s.reps} reps
                      </Badge>
                      <Badge variant="secondary" className="gap-1 bg-orange-500/10 text-orange-500">
                        <Flame className="h-3 w-3" />
                        {s.calories} cal
                      </Badge>
                      <Badge 
                        variant="outline" 
                        className={`${
                          s.accuracy > 80 ? 'text-green-500' : 
                          s.accuracy > 60 ? 'text-yellow-500' : 
                          'text-red-500'
                        }`}
                      >
                        {Math.round(Number(s.accuracy))}%
                      </Badge>
                      <Badge variant="ghost" className="text-xs">
                        {Math.floor(s.duration / 60)}:{(s.duration % 60).toString().padStart(2, '0')}
                      </Badge>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function StatCard({ icon: Icon, label, value, change, color = '' }: any) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.3 }}
    >
      <Card className="overflow-hidden transition-all hover:shadow-lg">
        <CardContent className="pt-6">
          <div className="flex items-center gap-4">
            <div className="rounded-lg bg-primary/10 p-3">
              <Icon className="h-6 w-6 text-primary" />
            </div>
            <div>
              <motion.p 
                key={value}
                initial={{ scale: 1.5, color: 'hsl(var(--primary))' }}
                animate={{ scale: 1, color: 'inherit' }}
                className={`font-display text-2xl font-bold ${color}`}
              >
                {value}
              </motion.p>
              <p className="text-sm text-muted-foreground">{label}</p>
              {change && (
                <p className="mt-1 text-xs text-muted-foreground/70">{change}</p>
              )}
            </div>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}