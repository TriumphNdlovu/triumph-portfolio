import type { Metadata, Viewport } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";

// SF Pro is used on Apple devices via the system font stack. Inter (the
// closest open equivalent) and JetBrains Mono are the fallbacks everywhere else.
const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
const mono = JetBrains_Mono({ subsets: ["latin"], variable: "--font-jetbrains", display: "swap" });

export const metadata: Metadata = {
  title: "Triumph Ndlovu | Portfolio",
  description:
    "Triumph Ndlovu — software engineer. Explore projects, skills, resume and blog on a desktop that works like a Mac.",
  keywords: [
    "Portfolio",
    "Triumph Ndlovu",
    "Software Engineer",
    "Triumph Ndlovu Portfolio",
    "Next.js",
    "University of Pretoria",
  ],
  authors: [{ name: "Triumph Ndlovu" }],
  icons: { icon: "/fav.svg" },
  openGraph: {
    title: "Triumph Ndlovu | Portfolio",
    description: "Projects, skills, resume and blog — on a desktop that works like a Mac.",
    type: "website",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  themeColor: "#000000",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${inter.variable} ${mono.variable}`} suppressHydrationWarning>
      <body>{children}</body>
    </html>
  );
}
