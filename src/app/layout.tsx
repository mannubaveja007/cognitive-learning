import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Socrates AI | Cognitive Deep-Learning Platform",
  description: "An AI-powered learning environment focused on maximizing genuine understanding, active recall, and productive struggle.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased dark">
      <body className="min-h-full flex flex-col bg-cyber-dark text-foreground">
        {children}
      </body>
    </html>
  );
}
