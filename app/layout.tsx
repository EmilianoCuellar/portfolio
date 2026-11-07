import "./globals.css";
import MotionProvider from "../components/motion/MotionProvider";

export const metadata = {
  title: "Emiliano Cuellar | Web3 Product Portfolio",
  description: "Emiliano Cuellar's portfolio: ColonyOS, the inventory platform built for Fyre Ants Dispensary, plus the Dazed Wallet, Proof of Product and zk-ID."
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <MotionProvider>{children}</MotionProvider>
      </body>
    </html>
  );
}
