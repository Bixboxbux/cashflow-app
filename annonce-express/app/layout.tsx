import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Annonce Express — ta photo devient une annonce prête à vendre",
  description:
    "Photographie ton objet, obtiens en quelques secondes un titre, une description et un prix prêts à coller sur Vinted ou Leboncoin.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="fr">
      <body className="min-h-dvh bg-stone-50 text-stone-900 antialiased">
        {children}
      </body>
    </html>
  );
}
