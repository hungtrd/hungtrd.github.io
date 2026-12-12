import "../styles.css";

import type { ReactNode } from "react";
import { Footer } from "../components/footer";
import { Header } from "../components/header";
import { SceneSlot } from "../components/scene-slot";

export default async function RootLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <link rel="icon" href="/favicon.svg" type="image/svg+xml" />
      <link rel="icon" href="/favicon.ico" sizes="16x16 32x32 48x48" />
      <meta name="theme-color" content="#1f1915" />
      <SceneSlot />
      <Header />
      <main className="main">
        {children}
        <Footer />
      </main>
    </>
  );
}

export const getConfig = async () => ({ render: "static" }) as const;
