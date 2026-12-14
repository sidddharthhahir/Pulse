import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import Sidebar from "@/components/Sidebar";
import DemoWelcome from "@/components/DemoWelcome";

const inter = Inter({ subsets: ["latin"], variable: "--font-sans" });
const jetbrainsMono = JetBrains_Mono({ subsets: ["latin"], variable: "--font-mono" });

export const metadata: Metadata = {
  title: "Pulse — Signal Terminal",
  description: "Your personal LinkedIn ghostwriter",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${jetbrainsMono.variable}`}>
      <body className="terminal-texture font-sans flex min-h-screen">
        <Sidebar />
        <main className="flex-1 px-14 py-12 max-w-[980px]">
          {process.env.PULSE_DEMO === "1" && (
            <div className="mb-8 rounded-md border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-sm text-amber-200">
              Read-only demo: these are real runs from my own use of Pulse. Nothing can be run or posted from here.
              <DemoWelcome />
            </div>
          )}
          {children}
        </main>
      </body>
    </html>
  );
}
