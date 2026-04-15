"use client";

import { motion, Variants } from "framer-motion";
import { Star } from "lucide-react";

const testimonials = [
  {
    name: "Sarah Chen",
    role: "Marketing Director",
    company: "TechFlow Inc.",
    content:
      "LinkAethr transformed our social media strategy completely. Our engagement increased by 340% in just 3 months. The AI agents feel like having a full marketing team working 24/7.",
    avatar: "SC",
    rating: 5,
  },
  {
    name: "Marcus Johnson",
    role: "Founder & CEO",
    company: "GrowthLab",
    content:
      "I was skeptical about AI handling our social media, but the results speak for themselves. We've grown from 5K to 50K followers in 6 months with zero additional marketing spend.",
    avatar: "MJ",
    rating: 5,
  },
  {
    name: "Emily Rodriguez",
    role: "Social Media Manager",
    company: "BrandVault Agency",
    content:
      "Managing 15 client accounts used to take our team 40+ hours a week. Now LinkAethr handles 80% of the work automatically. We've scaled to 30 clients without hiring anyone new.",
    avatar: "ER",
    rating: 5,
  },
  {
    name: "David Park",
    role: "Head of Growth",
    company: "ScaleUp Digital",
    content:
      "The multi-platform automation is a game-changer. Our clients see consistent branding and messaging across all channels, and the AI optimization keeps improving results.",
    avatar: "DP",
    rating: 5,
  },
  {
    name: "Lisa Thompson",
    role: "E-commerce Director",
    company: "ShopSmart Co.",
    content:
      "We integrated LinkAethr for our product launches and saw 5x ROI in the first month. The AI-generated content outperformed our manually created posts by a significant margin.",
    avatar: "LT",
    rating: 5,
  },
  {
    name: "Alex Rivera",
    role: "Digital Marketing Lead",
    company: "Innovate Labs",
    content:
      "The analytics and insights from LinkAethr helped us understand our audience better than any tool we've used. It's like having a data scientist on the marketing team.",
    avatar: "AR",
    rating: 5,
  },
];

const containerVariants: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.1 },
  },
};

const itemVariants: Variants = {
  hidden: { opacity: 0, y: 30 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.5, ease: "easeOut" },
  },
};

const colors = [
  "from-indigo-500 to-blue-500",
  "from-purple-500 to-pink-500",
  "from-amber-500 to-orange-500",
  "from-green-500 to-emerald-500",
  "from-cyan-500 to-blue-500",
  "from-violet-500 to-purple-500",
];

export default function TestimonialsSection() {
  return (
    <section id="testimonials" className="relative py-24 md:py-32">
      <div className="container mx-auto px-4 md:px-6 lg:px-8">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.6 }}
          className="mx-auto max-w-3xl text-center"
        >
          <div className="inline-flex items-center gap-2 rounded-full border border-amber-500/20 bg-amber-500/10 px-4 py-1.5 text-sm font-medium text-amber-500">
            Testimonials
          </div>
          <h2 className="mt-6 text-3xl font-bold tracking-tight sm:text-4xl md:text-5xl">
            Loved by{" "}
            <span className="bg-gradient-to-r from-amber-500 to-orange-600 bg-clip-text text-transparent">
              2,500+
            </span>{" "}
            Marketers
          </h2>
          <p className="mt-4 text-lg text-muted-foreground md:text-xl">
            See how businesses are scaling their social media with AI-powered
            automation.
          </p>
        </motion.div>

        {/* Testimonials Grid */}
        <motion.div
          className="mt-16 grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
        >
          {testimonials.map((testimonial, i) => (
            <motion.div
              key={testimonial.name}
              variants={itemVariants}
              className="group rounded-2xl border border-border/50 bg-card/30 p-6 transition-all duration-300 hover:border-indigo-500/30 hover:bg-card/60 hover:shadow-xl"
            >
              {/* Stars */}
              <div className="mb-4 flex gap-1">
                {Array.from({ length: testimonial.rating }).map((_, j) => (
                  <Star
                    key={j}
                    className="size-4 fill-amber-400 text-amber-400"
                  />
                ))}
              </div>

              {/* Content */}
              <p className="mb-6 text-sm leading-relaxed text-muted-foreground">
                &ldquo;{testimonial.content}&rdquo;
              </p>

              {/* Author */}
              <div className="flex items-center gap-3">
                <div
                  className={`flex size-10 items-center justify-center rounded-full bg-gradient-to-br ${colors[i]} text-sm font-semibold text-white`}
                >
                  {testimonial.avatar}
                </div>
                <div>
                  <div className="text-sm font-medium text-foreground">
                    {testimonial.name}
                  </div>
                  <div className="text-xs text-muted-foreground">
                    {testimonial.role}, {testimonial.company}
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
