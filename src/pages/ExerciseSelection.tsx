import { Link } from "react-router-dom";
import { exercises } from "@/lib/exercises";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";
import { motion } from "framer-motion";

const difficultyColor: Record<string, string> = {
  Beginner: "bg-success/20 text-success border-success/30",
  Intermediate: "bg-warning/20 text-warning border-warning/30",
  Advanced: "bg-error/20 text-error border-error/30",
};

export default function ExerciseSelection() {
  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="font-display text-3xl font-bold">Choose Your Exercise</h1>
        <p className="mt-2 text-muted-foreground">Select an exercise to start your AI-guided workout</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {exercises.map((ex, i) => (
          <motion.div
            key={ex.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.08 }}
          >
            <Card className="group relative overflow-hidden transition-all hover:border-primary/50 hover:shadow-lg hover:shadow-primary/5">
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="text-4xl">{ex.icon}</div>
                  <Badge variant="outline" className={difficultyColor[ex.difficulty]}>
                    {ex.difficulty}
                  </Badge>
                </div>
                <CardTitle className="font-display text-xl">{ex.name}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-sm text-muted-foreground">{ex.description}</p>
                <div className="flex flex-wrap gap-1.5">
                  {ex.targetMuscles.map((m) => (
                    <Badge key={m} variant="secondary" className="text-xs">
                      {m}
                    </Badge>
                  ))}
                </div>
                <Button className="w-full gap-2" asChild>
                  <Link to={`/workout/${ex.id}`}>
                    Start <ArrowRight className="h-4 w-4" />
                  </Link>
                </Button>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
