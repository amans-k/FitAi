import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Activity, Camera, BarChart3, Volume2, Zap, Target, Sparkles, ChevronDown } from "lucide-react";
import { motion, useScroll, useTransform, useSpring } from "framer-motion";
import { useRef, useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";

const features = [
  { icon: Camera, title: "Real-Time Pose Detection", desc: "AI tracks your body using your camera — no wearables needed." },
  { icon: Target, title: "Form Correction", desc: "Get instant feedback when your posture needs adjustment." },
  { icon: Zap, title: "Rep Counter", desc: "Automatic rep counting with per-rep accuracy scoring." },
  { icon: Volume2, title: "Voice Coaching", desc: "Spoken cues guide you through every rep." },
  { icon: BarChart3, title: "Progress Tracking", desc: "Charts and stats to track your improvement over time." },
  { icon: Activity, title: "5+ Exercises", desc: "Squats, push-ups, lunges, curls, and shoulder press." },
];

// Floating particles for background effect
const FloatingParticle = ({ delay = 0, x = 0, y = 0 }) => (
  <motion.div
    className="absolute h-2 w-2 rounded-full bg-primary/20"
    initial={{ x, y, scale: 0, opacity: 0 }}
    animate={{
      x: [x, x + 100, x - 50, x],
      y: [y, y - 100, y + 50, y],
      scale: [0, 1, 0.5, 0],
      opacity: [0, 0.5, 0.3, 0],
    }}
    transition={{
      duration: 20,
      delay,
      repeat: Infinity,
      ease: "linear",
    }}
  />
);

export default function Landing() {
  const heroRef = useRef<HTMLElement>(null);
  const featuresRef = useRef<HTMLElement>(null);
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  // Check auth state on mount
  useEffect(() => {
    const checkUser = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      setUser(user);
      setLoading(false);
    };

    checkUser();

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user || null);
    });

    return () => subscription.unsubscribe();
  }, []);
  
  // Parallax scroll effects
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"]
  });
  
  const y = useTransform(scrollYProgress, [0, 1], ["0%", "50%"]);
  const opacity = useTransform(scrollYProgress, [0, 0.5, 1], [1, 0.5, 0]);
  const scale = useTransform(scrollYProgress, [0, 1], [1, 0.8]);
  
  const springY = useSpring(y, { stiffness: 100, damping: 30 });

  // Mouse move effect for hero section
  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (heroRef.current) {
        const { left, top, width, height } = heroRef.current.getBoundingClientRect();
        const x = (e.clientX - left) / width - 0.5;
        const y = (e.clientY - top) / height - 0.5;
        setMousePosition({ x, y });
      }
    };

    window.addEventListener("mouseemove", handleMouseMove);
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, []);

  // Scroll to features
  const scrollToFeatures = () => {
    featuresRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  if (loading) {
    return (
      <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="flex min-h-[calc(100vh-4rem)] flex-col overflow-hidden">
      {/* Floating particles background */}
      <div className="fixed inset-0 pointer-events-none">
        {[...Array(20)].map((_, i) => (
          <FloatingParticle
            key={i}
            delay={i * 0.5}
            x={Math.random() * window.innerWidth}
            y={Math.random() * window.innerHeight}
          />
        ))}
      </div>

      {/* Hero Section with Parallax */}
      <motion.section
        ref={heroRef}
        style={{ y: springY, opacity, scale }}
        className="relative flex flex-1 flex-col items-center justify-center px-4 py-20 text-center"
      >
        {/* Animated gradient orbs */}
        <motion.div
          className="absolute inset-0 overflow-hidden"
          animate={{
            rotate: [0, 360],
          }}
          transition={{
            duration: 50,
            repeat: Infinity,
            ease: "linear",
          }}
        >
          <motion.div
            className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 h-[800px] w-[800px] rounded-full bg-gradient-to-r from-primary/20 via-accent/20 to-primary/20 blur-[120px]"
            animate={{
              scale: [1, 1.2, 1],
              rotate: [0, 180, 360],
            }}
            transition={{
              duration: 20,
              repeat: Infinity,
              ease: "easeInOut",
            }}
          />
        </motion.div>

        {/* Floating icons */}
        <motion.div
          className="absolute left-[10%] top-[20%]"
          animate={{
            y: [-20, 20, -20],
            rotate: [-10, 10, -10],
          }}
          transition={{
            duration: 6,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        >
          <Activity className="h-12 w-12 text-primary/20" />
        </motion.div>
        
        <motion.div
          className="absolute right-[15%] top-[30%]"
          animate={{
            y: [20, -20, 20],
            rotate: [10, -10, 10],
          }}
          transition={{
            duration: 7,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        >
          <Zap className="h-12 w-12 text-accent/20" />
        </motion.div>

        <motion.div
          className="absolute left-[20%] bottom-[20%]"
          animate={{
            x: [-30, 30, -30],
            rotate: [-15, 15, -15],
          }}
          transition={{
            duration: 8,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        >
          <Target className="h-12 w-12 text-primary/20" />
        </motion.div>

        {/* Main content with mouse parallax */}
        <motion.div
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className="relative z-10"
          style={{
            x: mousePosition.x * 30,
            y: mousePosition.y * 30,
          }}
        >
          {/* Animated badge */}
          <motion.div
            className="mb-6 inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/10 px-4 py-1.5 text-sm font-medium text-primary"
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: "spring", stiffness: 200, damping: 15 }}
            whileHover={{ scale: 1.05 }}
          >
            <motion.div
              animate={{ rotate: [0, 360] }}
              transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
            >
              <Sparkles className="h-4 w-4" />
            </motion.div>
            AI-Powered Fitness
          </motion.div>

          {/* Main heading with stagger animation */}
          <motion.h1 
            className="mb-6 font-display text-5xl font-black leading-tight tracking-tight sm:text-7xl"
            initial="hidden"
            animate="visible"
            variants={{
              hidden: { opacity: 0 },
              visible: {
                opacity: 1,
                transition: {
                  staggerChildren: 0.1,
                },
              },
            }}
          >
            <motion.span
              variants={{
                hidden: { y: 50, opacity: 0 },
                visible: { y: 0, opacity: 1 },
              }}
              transition={{ type: "spring", stiffness: 100 }}
              className="inline-block"
            >
              Your
            </motion.span>{" "}
            <motion.span
              variants={{
                hidden: { y: 50, opacity: 0 },
                visible: { y: 0, opacity: 1 },
              }}
              transition={{ type: "spring", stiffness: 100, delay: 0.1 }}
              className="inline-block"
            >
              Personal
            </motion.span>
            <br />
            <motion.span
              variants={{
                hidden: { y: 50, opacity: 0 },
                visible: { y: 0, opacity: 1 },
              }}
              transition={{ type: "spring", stiffness: 100, delay: 0.2 }}
              className="relative inline-block"
            >
              <span className="relative z-10 text-primary glow-text">AI Trainer</span>
              <motion.span
                className="absolute -inset-1 bg-primary/20 blur-xl rounded-full -z-10"
                animate={{
                  scale: [1, 1.2, 1],
                  opacity: [0.3, 0.6, 0.3],
                }}
                transition={{
                  duration: 3,
                  repeat: Infinity,
                  ease: "easeInOut",
                }}
              />
            </motion.span>
          </motion.h1>

          {/* Description with fade-in */}
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5, duration: 0.6 }}
            className="mx-auto mb-10 max-w-xl text-lg text-muted-foreground"
          >
            Real-time pose detection, form correction, and voice coaching — all running in your browser. No equipment needed.
          </motion.p>

          {/* Conditional Buttons based on auth state */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.7, duration: 0.6 }}
            className="flex flex-col gap-3 sm:flex-row sm:justify-center"
          >
            <motion.div
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              transition={{ type: "spring", stiffness: 400, damping: 17 }}
            >
              <Button size="lg" className="glow-primary text-lg font-semibold relative overflow-hidden group" asChild>
                <Link to="/exercises">
                  <motion.span
                    className="absolute inset-0 bg-white/20"
                    initial={{ x: "-100%" }}
                    whileHover={{ x: "100%" }}
                    transition={{ duration: 0.5 }}
                  />
                  <span className="relative z-10">Start Workout</span>
                </Link>
              </Button>
            </motion.div>

            {/* Show Create Account only if user is not logged in */}
            {!user && (
              <motion.div
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                transition={{ type: "spring", stiffness: 400, damping: 17 }}
              >
                <Button size="lg" variant="outline" className="text-lg group relative overflow-hidden" asChild>
                  <Link to="/auth">
                    <motion.span
                      className="absolute inset-0 bg-primary/10"
                      initial={{ y: "100%" }}
                      whileHover={{ y: "0%" }}
                      transition={{ duration: 0.3 }}
                    />
                    <span className="relative z-10">Create Account</span>
                  </Link>
                </Button>
              </motion.div>
            )}

            {/* Show Dashboard button if user is logged in */}
            {user && (
              <motion.div
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                transition={{ type: "spring", stiffness: 400, damping: 17 }}
              >
                <Button size="lg" variant="outline" className="text-lg group relative overflow-hidden" asChild>
                  <Link to="/dashboard">
                    <motion.span
                      className="absolute inset-0 bg-primary/10"
                      initial={{ y: "100%" }}
                      whileHover={{ y: "0%" }}
                      transition={{ duration: 0.3 }}
                    />
                    <span className="relative z-10">Dashboard</span>
                  </Link>
                </Button>
              </motion.div>
            )}
          </motion.div>

          {/* Welcome message for logged in users */}
          {user && (
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.9 }}
              className="mt-4 text-sm text-muted-foreground"
            >
              Welcome back, {user.user_metadata?.display_name || user.email}!
            </motion.p>
          )}
        </motion.div>

        {/* Scroll indicator */}
        <motion.button
          onClick={scrollToFeatures}
          className="absolute bottom-8 left-1/2 -translate-x-1/2 text-muted-foreground hover:text-primary transition-colors"
          animate={{ y: [0, 10, 0] }}
          transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
        >
          <ChevronDown className="h-6 w-6" />
        </motion.button>
      </motion.section>

      {/* Features Section with Reveal Animation */}
      <motion.section
        ref={featuresRef}
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.8 }}
        className="border-t border-border bg-card/50 px-4 py-20 relative overflow-hidden"
      >
        {/* Background pattern */}
        <div className="absolute inset-0 opacity-5">
          <div className="absolute inset-0" style={{
            backgroundImage: `radial-gradient(circle at 2px 2px, currentColor 1px, transparent 0)`,
            backgroundSize: '40px 40px'
          }} />
        </div>

        <div className="container mx-auto relative z-10">
          <motion.h2
            initial={{ y: 50, opacity: 0 }}
            whileInView={{ y: 0, opacity: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="mb-12 text-center font-display text-3xl font-bold"
          >
            Everything You Need
          </motion.h2>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {features.map((f, i) => (
              <motion.div
                key={f.title}
                initial={{ opacity: 0, y: 50, scale: 0.9 }}
                whileInView={{ opacity: 1, y: 0, scale: 1 }}
                viewport={{ once: true, amount: 0.3 }}
                transition={{
                  delay: i * 0.1,
                  duration: 0.5,
                  type: "spring",
                  stiffness: 100,
                }}
                whileHover={{
                  scale: 1.05,
                  boxShadow: "0 20px 40px -20px hsl(var(--primary) / 0.3)",
                  transition: { type: "spring", stiffness: 400, damping: 17 }
                }}
                className="rounded-xl border border-border bg-card p-6 transition-colors hover:border-primary/40 group cursor-pointer relative overflow-hidden"
              >
                {/* Hover effect background */}
                <motion.div
                  className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-transparent"
                  initial={{ opacity: 0, x: "-100%" }}
                  whileHover={{ opacity: 1, x: "0%" }}
                  transition={{ duration: 0.4 }}
                />

                <motion.div
                  whileHover={{ rotate: 360 }}
                  transition={{ duration: 0.5 }}
                  className="relative z-10"
                >
                  <f.icon className="mb-4 h-8 w-8 text-primary" />
                </motion.div>

                <motion.h3
                  initial={{ x: -20, opacity: 0 }}
                  whileInView={{ x: 0, opacity: 1 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.1 + 0.2 }}
                  className="mb-2 font-display text-lg font-semibold relative z-10"
                >
                  {f.title}
                </motion.h3>

                <motion.p
                  initial={{ opacity: 0 }}
                  whileInView={{ opacity: 1 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.1 + 0.3 }}
                  className="text-sm text-muted-foreground relative z-10"
                >
                  {f.desc}
                </motion.p>

                {/* Animated border on hover */}
                <motion.div
                  className="absolute bottom-0 left-0 h-1 bg-primary"
                  initial={{ width: 0 }}
                  whileHover={{ width: "100%" }}
                  transition={{ duration: 0.3 }}
                />
              </motion.div>
            ))}
          </div>
        </div>
      </motion.section>
    </div>
  );
}
