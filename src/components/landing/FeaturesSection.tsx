"use client";

import { motion } from "framer-motion";
import {
  Brain,
  Calendar,
  BarChart3,
  MessageSquare,
  Palette,
  Globe,
  Target,
  Layers,
} from "lucide-react";

const features = [
  {
    icon: Brain,
    title: "AI Content Generation",
    description:
      "Generate high-performing posts, captions, and hashtags tailored to your brand voice using advanced AI models.",
    color: "from-indigo-500 to-blue-500",
  },
  {
    icon: Calendar,
    title: "Smart Scheduling",
    description:
      "AI determines the optimal posting times for each platform to maximize reach and engagement automatically.",
    color: "from-purple-500 to-pink-500",
  },
  {
    icon: BarChart3,
    title: "Analytics Dashboard",
    description:
      "Real-time performance tracking with actionable insights and AI-generated recommendations for improvement.",
    color: "from-amber-500 to-orange-500",
  },
  {
    icon: MessageSquare,
    title: "Engagement Automation",
    description:
      "AI agents respond to comments and messages, engage with your audience, and build community automatically.",
    color: "from-green-500 to-emerald-500",
  },
  {
    icon: Palette,
    title: "Visual Content Creation",
    description:
      "Generate stunning images, videos, and infographics that align with your brand identity using AI.",
    color: "from-pink-500 to-rose-500",
  },
  {
    icon: Globe,
    title: "Multi-Platform Support",
    description:
      "Manage Twitter, Instagram, Facebook, LinkedIn, YouTube, and TikTok from a single unified dashboard.",
    color: "from-cyan-500 to-blue-500",
  },
  {
    icon: Target,
    title: "Audience Targeting",
    description:
      "AI identifies and targets your ideal audience segments based on behavior, interests, and engagement patterns.",
    color: "from-violet-500 to-purple-500",
  },
  {
    icon: Layers,
    title: "Campaign Management",
    description:
      "Plan, execute, and optimize multi-channel marketing campaigns with AI-driven strategy recommendations.",
    color: "from-red-500 to-pink-500",
  },
];

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.1 },
  },
};

const itemVariants: {
  hidden: { opacity: number; y: number };
  visible: {
    opacity: number;
    y: number;
    transition: { duration: number; ease: [number, number, number, number] };
  };
} = {
  hidden: { opacity: 0, y: 40 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.5, ease: [0.25, 0.1, 0.25, 1] },
  },
};

export default function FeaturesSection() {
  return (
    <section id="features" className="relative py-24 md:py-32">
      <div className="container mx-auto px-4 md:px-6 lg:px-8">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.6 }}
          className="mx-auto max-w-3xl text-center"
        >
          <div className="inline-flex items-center gap-2 rounded-full border border-indigo-500/20 bg-indigo-500/10 px-4 py-1.5 text-sm font-medium text-indigo-500">
            Features
          </div>
          <h2 className="mt-6 text-3xl font-bold tracking-tight sm:text-4xl md:text-5xl">
            Everything You Need to{" "}
            <span className="bg-gradient-to-r from-indigo-500 to-purple-600 bg-clip-text text-transparent">
              Dominate Social
            </span>
          </h2>
          <p className="mt-4 text-lg text-muted-foreground md:text-xl">
            Our AI agents handle every aspect of your social media marketing,
            from content creation to analytics and optimization.
          </p>
        </motion.div>

        {/* Features Grid */}
        <motion.div
          className="mt-16 grid gap-6 sm:grid-cols-2 lg:grid-cols-4"
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-50px" }}
        >
          {features.map((feature, i) => (
            <motion.div
              key={feature.title}
              variants={itemVariants}
              className="group relative rounded-2xl border border-border/50 bg-card/30 p-6 shadow-sm transition-all duration-300 hover:border-indigo-500/30 hover:bg-card/60 hover:shadow-xl hover:-translate-y-1"
            >
              <div
                className={`mb-4 flex size-12 items-center justify-center rounded-xl bg-gradient-to-br ${feature.color} shadow-lg`}
              >
                <feature.icon className="size-6 text-white" />
              </div>
              <h3 className="mb-2 text-lg font-semibold text-foreground">
                {feature.title}
              </h3>
              <p className="text-sm leading-relaxed text-muted-foreground">
                {feature.description}
              </p>
              {/* Hover glow effect */}
              <div
                className={`absolute inset-0 rounded-2xl bg-gradient-to-br ${feature.color} opacity-0 transition-opacity duration-300 group-hover:opacity-5`}
              />
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
