import type { Metadata, Viewport } from "next";
import { Fraunces, Public_Sans, JetBrains_Mono } from "next/font/google";
import "./globals.css";

const titre = Fraunces({
  subsets: ["latin"],
  weight: ["600", "700"],
  variable: "--police-titre",
  display: "swap",
});

const corps = Public_Sans({
  subsets: ["latin"],
  variable: "--police-corps",
  display: "swap",
});

const mono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--police-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "CENDRES",
  description: "Une descente par jour. Même seed pour tout le monde.",
};

export const viewport: Viewport = {
  themeColor: "#14110E",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="fr" className={`${titre.variable} ${corps.variable} ${mono.variable}`}>
      <body className="grain antialiased">{children}</body>
    </html>
  );
}
