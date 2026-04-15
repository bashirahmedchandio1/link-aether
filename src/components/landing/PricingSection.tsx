"use client";

import { motion, Variants } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Check, Sparkles, Rocket, Building2 } from "lucide-react";

const plans = [
  {
    name: "Starter",
    icon: Sparkles,
    price: { monthly: 29, annual: 24 },
    description: "Perfect for individuals and small businesses starting with AI-powered marketing.",
    features: [
      "3 social media accounts",
      "50 AI-generated posts/month",
      "Basic analytics dashboard",
      "Auto-scheduling",
      "Email support",
    ],
    cta: "Start Free Trial",
    popular: false,
    color: "from-blue-500 to-cyan-500",
  },
  {
    name: "Professional",
    icon: Rocket,
    price: { monthly: 79, annual: 66 },
    description: "For growing businesses that need advanced AI capabilities and more platforms.",
    features: [
      "10 social media accounts",
      "Unlimited AI-generated posts",
      "Advanced analytics & reports",
      "Visual content generation",
      "Engagement automation",
      "Priority support",
      "Custom brand voice",
    ],
    cta: "Start Free Trial",
    popular: true,
    color: "from-indigo-500 to-purple-600",
  },
  {
    name: "Enterprise",
    icon: Building2,
    price: { monthly: 199, annual: 166 },
    description: "For agencies and large teams requiring full AI marketing automation at scale.",
    features: [
      "Unlimited social accounts",
      "Unlimited AI-generated posts",
      "White-label analytics",
      "Multi-team collaboration",
      "Custom AI model training",
      "API access",
      "Dedicated account manager",
      "SLA guarantee",
    ],
    cta: "Contact Sales",
    popular: false,
    color: "from-amber-500 to-orange-500",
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
  hidden: { opacity: 0, y: 40 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.5, ease: "easeOut" },
  },
};

export default function PricingSection() {
  return (
    <section id="pricing" className="relative py-24 md:py-32">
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
            Pricing
          </div>
          <h2 className="mt-6 text-3xl font-bold tracking-tight sm:text-4xl md:text-5xl">
            Simple,{" "}
            <span className="bg-gradient-to-r from-indigo-500 to-purple-600 bg-clip-text text-transparent">
              Transparent
            </span>{" "}
            Pricing
          </h2>
          <p className="mt-4 text-lg text-muted-foreground md:text-xl">
            Start free for 14 days. No credit card required. Cancel anytime.
          </p>
        </motion.div>

        {/* Pricing Cards */}
        <motion.div
          className="mt-16 grid gap-8 lg:grid-cols-3"
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
        >
          {plans.map((plan) => (
            <motion.div
              key={plan.name}
              variants={itemVariants}
              className={`group relative flex flex-col rounded-2xl border p-8 transition-all duration-300 hover:-translate-y-2 hover:shadow-2xl ${
                plan.popular
                  ? "border-indigo-500/50 bg-gradient-to-b from-indigo-500/10 to-purple-500/10 shadow-xl"
                  : "border-border/50 bg-card/30 hover:border-indigo-500/30"
              }`}
            >
              {/* Popular badge */}
              {plan.popular && (
                <div className="absolute -top-4 left-1/2 -translate-x-1/2 rounded-full bg-gradient-to-r from-indigo-500 to-purple-600 px-4 py-1 text-xs font-semibold text-white shadow-lg">
                  Most Popular
                </div>
              )}

              {/* Header */}
              <div className="mb-6">
                <div
                  className={`mb-4 inline-flex size-12 items-center justify-center rounded-xl bg-gradient-to-br ${plan.color} shadow-lg`}
                >
                  <plan.icon className="size-6 text-white" />
                </div>
                <h3 className="text-xl font-bold text-foreground">{plan.name}</h3>
                <p className="mt-2 text-sm text-muted-foreground">{plan.description}</p>
              </div>

              {/* Price */}
              <div className="mb-6">
                <div className="flex items-baseline gap-1">
                  <span className="text-sm text-muted-foreground">$</span>
                  <span className="text-5xl font-bold text-foreground">
                    {plan.price.monthly}
                  </span>
                  <span className="text-sm text-muted-foreground">/month</span>
                </div>
                {plan.price.annual < plan.price.monthly && (
                  <p className="mt-1 text-xs text-green-500">
                    Save ${((plan.price.monthly - plan.price.annual) * 12).toFixed(0)}/yr with annual billing
                  </p>
                )}
              </div>

              {/* Features */}
              <ul className="mb-8 flex-1 space-y-3">
                {plan.features.map((feature) => (
                  <li key={feature} className="flex items-start gap-3 text-sm">
                    <Check className="mt-0.5 size-4 shrink-0 text-green-500" />
                    <span className="text-muted-foreground">{feature}</span>
                  </li>
                ))}
              </ul>

              {/* CTA */}
              <Button
                size="lg"
                className={`w-full ${
                  plan.popular
                    ? "bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700"
                    : "border-border bg-background hover:bg-muted"
                } ${plan.popular ? "" : "border"}`}
                variant={plan.popular ? "default" : "outline"}
              >
                {plan.cta}
              </Button>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
