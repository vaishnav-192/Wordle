import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Wordle — Glass Edition",
  description:
    "A modern Wordle-style word guessing game with glassmorphism UI, built with Next.js, TypeScript, and Tailwind CSS.",
  openGraph: {
    title: "Wordle — Glass Edition",
    description: "Guess the 5-letter word in 6 tries!",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-screen antialiased text-white overflow-x-hidden">
        {/* Animated background */}
        <div className="gradient-bg" />
        <div className="orb orb-1" />
        <div className="orb orb-2" />
        <div className="orb orb-3" />
        {children}
      </body>
    </html>
  );
}
