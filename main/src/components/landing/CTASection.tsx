"use client";

import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { ArrowRight, Sparkles } from "lucide-react";
import {
  TwitterIcon,
  InstagramIcon,
  FacebookIcon,
  LinkedInIcon,
  YouTubeIcon,
} from "./SocialIcons";

export default function CTASection() {
  return (
    <section className="relative py-24 md:py-32">
      <div className="container mx-auto px-4 md:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-indigo-600 via-purple-600 to-pink-600 px-8 py-16 shadow-2xl md:px-16 md:py-24"
        >
          {/* Background pattern */}
          <div className="pointer-events-none absolute inset-0">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_50%,rgba(255,255,255,0.1),transparent_50%)]" />
            <div className="absolute -top-24 -right-24 size-96 rounded-full bg-white/10 blur-3xl" />
            <div className="absolute -bottom-24 -left-24 size-96 rounded-full bg-white/10 blur-3xl" />
          </div>

          <div className="relative mx-auto max-w-3xl text-center">
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.2 }}
              className="mb-6 inline-flex items-center gap-2 rounded-full bg-white/20 px-4 py-1.5 text-sm font-medium text-white backdrop-blur-sm"
            >
              <Sparkles className="size-4" />
              Start Your Free Trial Today
            </motion.div>

            <motion.h2
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.3 }}
              className="text-3xl font-bold tracking-tight text-white sm:text-4xl md:text-5xl"
            >
              Ready to 10x Your Social Media Presence?
            </motion.h2>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.4 }}
              className="mx-auto mt-6 max-w-2xl text-lg text-white/80 md:text-xl"
            >
              Join thousands of marketers who are saving time and getting better
              results with AI-powered social media automation.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.5 }}
              className="mt-8 flex flex-wrap justify-center gap-4"
            >
              <Button
                size="lg"
                className="bg-white px-8 text-base font-semibold text-indigo-600 hover:bg-white/90"
              >
                Get Started Free
                <ArrowRight className="ml-2 size-4" />
              </Button>
              <Button
                size="lg"
                variant="outline"
                className="border-white/30 px-8 text-base text-white bg-white/20 hover:bg-white/20 hover:text-white"
              >
                Schedule Demo
              </Button>
            </motion.div>

            {/* Supported platforms */}
            <motion.div
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.6 }}
              className="mt-12 flex flex-wrap justify-center gap-6 text-white/60"
            >
              <div className="flex items-center gap-2 text-sm">
                <TwitterIcon className="size-4" />
                <span>Twitter</span>
              </div>
              <div className="flex items-center gap-2 text-sm">
                <InstagramIcon className="size-4" />
                <span>Instagram</span>
              </div>
              <div className="flex items-center gap-2 text-sm">
                <FacebookIcon className="size-4" />
                <span>Facebook</span>
              </div>
              <div className="flex items-center gap-2 text-sm">
                <LinkedInIcon className="size-4" />
                <span>LinkedIn</span>
              </div>
              <div className="flex items-center gap-2 text-sm">
                <YouTubeIcon className="size-4" />
                <span>YouTube</span>
              </div>
            </motion.div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
