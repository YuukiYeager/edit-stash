import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Edit Stash — Centralized Creative Asset Hub",
  description:
    "Collect, preview, grade, audition, and organize B-roll, SFX, overlays, LUTs, fonts, textures, and memes in one Pro Studio workspace.",
  icons: {
    icon: [
      { url: "/favicon.svg", type: "image/svg+xml" },
    ],
    shortcut: "/favicon.svg",
    apple: "/favicon.svg",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Fira+Code:wght@400;500;600;700&family=Fira+Sans:wght@300;400;500;600;700&display=swap"
        />
      </head>
      <body className="min-h-screen bg-[#07080B] text-slate-50 antialiased selection:bg-rose-500/30 selection:text-rose-100">
        {children}
      </body>
    </html>
  );
}
