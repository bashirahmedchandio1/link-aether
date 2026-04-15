import type { Metadata } from "next";

import "./globals.css";
import { cn } from "@/lib/utils";
import { Poppins } from "next/font/google";
import { AuthProvider } from "@/lib/auth/auth-context";
import { AuthListener } from "@/lib/auth/auth-listener";
import { Toaster } from "react-hot-toast";

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "LinkAethr - Agentic AI Social Marketing Platform",
  description:
    "Agentic AI Social Marketing Platform SaaS for businesses to automate and optimize their social media marketing efforts.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={cn("h-full", "antialiased", poppins.className)}>
      <body className="min-h-full flex flex-col">
        <AuthProvider>
          <AuthListener />
          {children}
          <Toaster
            position="top-right"
            toastOptions={{
              duration: 4000,
              style: {
                background: "#fff",
                color: "#111827",
                border: "1px solid #e5e7eb",
                borderRadius: "12px",
                fontSize: "14px",
                fontWeight: "500",
                boxShadow: "0 4px 24px rgba(0,0,0,0.08)",
              },
              success: {
                iconTheme: { primary: "#6366f1", secondary: "#fff" },
              },
              error: {
                iconTheme: { primary: "#ef4444", secondary: "#fff" },
              },
            }}
          />
        </AuthProvider>
      </body>
    </html>
  );
}
