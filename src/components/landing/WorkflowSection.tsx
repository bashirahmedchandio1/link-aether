"use client";

import { motion, Variants } from "framer-motion";
import dynamic from "next/dynamic";
import { Brain, Share2, BarChart3, MessageSquare, Settings } from "lucide-react";

const AgentWorkflowScene = dynamic(() => import("./AgentWorkflowScene"), {
  ssr: false,
  loading: () => (
    <div className="flex size-full items-center justify-center text-muted-foreground">
      Loading 3D Scene...
    </div>
  ),
});

const workflowSteps = [
  {
    icon: Brain,
    title: "AI Agent Analyzes",
    description: "Our AI analyzes your brand, audience, and competitors to develop a personalized marketing strategy.",
    color: "from-indigo-500 to-blue-500",
  },
  {
    icon: Settings,
    title: "Content Creation",
    description: "AI generates tailored content — posts, images, videos, and captions — optimized for each platform.",
    color: "from-purple-500 to-pink-500",
  },
  {
    icon: Share2,
    title: "Multi-Platform Publishing",
    description: "Content is automatically scheduled and published across all your connected social platforms.",
    color: "from-amber-500 to-orange-500",
  },
  {
    icon: MessageSquare,
    title: "Smart Engagement",
    description: "AI monitors interactions, responds to comments, and engages with your audience in real-time.",
    color: "from-green-500 to-emerald-500",
  },
  {
    icon: BarChart3,
    title: "Analytics & Optimization",
    description: "Continuous performance tracking with AI-driven optimizations to improve results over time.",
    color: "from-cyan-500 to-blue-500",
  },
];

const containerVariants: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.15 },
  },
};

const itemVariants: Variants = {
  hidden: { opacity: 0, x: -30 },
  visible: {
    opacity: 1,
    x: 0,
    transition: { duration: 0.5, ease: "easeOut" },
  },
};

export default function WorkflowSection() {
  return (
    <section id="workflow" className="relative overflow-hidden py-24 md:py-32">
      {/* Background */}
      <div className="absolute inset-0 bg-gradient-to-b from-background via-indigo-500/5 to-background" />

      <div className="container relative mx-auto px-4 md:px-6 lg:px-8">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.6 }}
          className="mx-auto max-w-3xl text-center"
        >
          <div className="inline-flex items-center gap-2 rounded-full border border-purple-500/20 bg-purple-500/10 px-4 py-1.5 text-sm font-medium text-purple-500">
            How It Works
          </div>
          <h2 className="mt-6 text-3xl font-bold tracking-tight sm:text-4xl md:text-5xl">
            One AI Agent,{" "}
            <span className="bg-gradient-to-r from-purple-500 to-pink-600 bg-clip-text text-transparent">
              Every Platform
            </span>
          </h2>
          <p className="mt-4 text-lg text-muted-foreground md:text-xl">
            Connect once, publish everywhere. Our AI agent orchestrates your
            entire social media presence from a single intelligent workflow.
          </p>
        </motion.div>

        <div className="mt-16 grid gap-12 lg:grid-cols-2 lg:gap-16">
          {/* Left - Workflow Steps */}
          <motion.div
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="flex flex-col gap-6"
          >
            {workflowSteps.map((step, i) => (
              <motion.div
                key={step.title}
                variants={itemVariants}
                className="group flex gap-4 rounded-xl border border-border/50 bg-card/30 p-5 transition-all duration-300 hover:border-purple-500/30 hover:bg-card/60"
              >
                <div className="flex flex-col items-center gap-2">
                  <div
                    className={`flex size-12 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br ${step.color} shadow-lg`}
                  >
                    <step.icon className="size-5 text-white" />
                  </div>
                  {i < workflowSteps.length - 1 && (
                    <div className="h-8 w-px bg-border group-hover:bg-purple-500/50" />
                  )}
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-3">
                    <span className="text-xs font-mono text-muted-foreground">
                      Step {i + 1}
                    </span>
                    <h3 className="text-lg font-semibold text-foreground">
                      {step.title}
                    </h3>
                  </div>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {step.description}
                  </p>
                </div>
              </motion.div>
            ))}
          </motion.div>

          {/* Right - 3D Scene */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7 }}
            className="relative flex min-h-[500px] items-center justify-center rounded-2xl border border-border/50 bg-gradient-to-br from-indigo-500/5 via-purple-500/5 to-pink-500/5 p-4 shadow-xl"
          >
            <AgentWorkflowScene className="size-full" />
            {/* Label overlay */}
            <div className="absolute bottom-6 left-6 right-6 rounded-lg border border-border/50 bg-background/80 px-4 py-3 backdrop-blur-sm">
              <div className="flex items-center gap-3">
                <div className="flex size-3 items-center justify-center rounded-full bg-green-500">
                  <div className="size-2 animate-ping rounded-full bg-green-400" />
                </div>
                <span className="text-sm font-medium">
                  AI Agent actively managing 5 platforms
                </span>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
