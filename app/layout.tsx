import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { Navbar } from "@/components/layout/Navbar";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "SoloStack Labs — AI Cybersecurity Learning Platform",
    template: "%s | SoloStack Labs",
  },
  description:
    "The AI-powered study and cybersecurity lab platform for beginner IT students. Learn networking, security fundamentals, and more.",
  keywords: ["cybersecurity", "IT learning", "AI study", "networking", "beginner IT"],
  openGraph: {
    title: "SoloStack Labs",
    description: "AI study and cybersecurity lab platform for beginner IT students.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.variable} ${jetbrainsMono.variable}`}>
      <body className="min-h-screen bg-[#0a0e1a] font-sans antialiased text-slate-100 flex flex-col">
        <Navbar />
        <main className="flex-1">{children}</main>
        <footer className="border-t border-white/5 bg-[#0a0e1a] py-8 mt-auto">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row justify-between items-center gap-4">
            <p className="text-sm text-slate-500">
              © {new Date().getFullYear()} SoloStack Labs. All rights reserved.
            </p>
            <div className="flex gap-6 text-sm text-slate-400">
              <a href="/terms" className="hover:text-cyan-400 transition-colors">Terms</a>
              <a href="/privacy" className="hover:text-cyan-400 transition-colors">Privacy</a>
              <a href="mailto:editor@solostack.tech" className="hover:text-cyan-400 transition-colors">Support</a>
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}
