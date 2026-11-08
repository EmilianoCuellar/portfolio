import "./globals.css";
import type { Metadata, Viewport } from "next";
import MotionProvider from "../components/motion/MotionProvider";
import Cursor from "../components/ui/Cursor";
import Preloader from "../components/ui/Preloader";

export const metadata: Metadata = {
  title: { default: "Emiliano Cuellar — The Colony", template: "%s — Emiliano Cuellar" },
  description: "Product engineer building ColonyOS, Proof of Product, zk-ID and the Ganja Gang ecosystem. Interactive portfolio.",
  openGraph: { title: "Emiliano Cuellar — The Colony", description: "Systems that behave like a colony. Interactive portfolio." }
};

export const viewport: Viewport = { themeColor: "#0d0b09" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" id="top">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Syne:wght@700;800&family=Inter:wght@400;500;600&family=JetBrains+Mono:wght@400;500&display=swap" />
      </head>
      <body>
        <a className="skip" href="#main">Skip to content</a>
        <Preloader />
        <MotionProvider>{children}</MotionProvider>
        <Cursor />
      </body>
    </html>
  );
}
