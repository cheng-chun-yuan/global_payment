import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Global Payment — Japan → Taiwan",
  description:
    "Cross-border payment powered by stablecoin settlement. Faster, cheaper, transparent.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.variable} ${jetbrainsMono.variable} dark`}>
      <head>
        {/* Preload heavy globe textures so they're cached before user clicks Send */}
        <link rel="preload" href="https://unpkg.com/three-globe/example/img/earth-night.jpg" as="image" />
        <link rel="preload" href="https://unpkg.com/three-globe/example/img/night-sky.png" as="image" />
      </head>
      <body className="min-h-screen bg-zinc-950 text-white font-sans antialiased">
        {children}
      </body>
    </html>
  );
}
