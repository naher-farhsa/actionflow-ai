import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { Toaster } from "react-hot-toast";
import Navbar from "@/components/Navbar";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Meeting-to-Task Bot | AI-Powered Task Extraction",
  description:
    "Extract actionable tasks, owners, and deadlines from meeting transcripts using local AI. Powered by Ollama.",
  keywords: ["meeting", "task", "AI", "ollama", "productivity"],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <Navbar />
        <main>{children}</main>
        <Toaster
          position="bottom-right"
          toastOptions={{
            style: {
              background: "rgba(26, 26, 46, 0.95)",
              color: "#f0f0f5",
              border: "1px solid rgba(255,255,255,0.1)",
              backdropFilter: "blur(10px)",
              borderRadius: "12px",
              fontSize: "0.9rem",
            },
          }}
        />
      </body>
    </html>
  );
}
