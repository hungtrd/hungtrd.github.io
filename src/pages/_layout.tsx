import "../styles.css";

import type { ReactNode } from "react";
import { Header } from "../components/header";
import { SceneSlot } from "../components/scene-slot";

export default async function RootLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <link rel="icon" href="/favicon.ico" />
      <meta name="theme-color" content="#f4ead9" />
      <Header />
      <main className="main">
        <SceneSlot />
        {children}
        <footer className="footer">© {new Date().getFullYear()} Hung Tran</footer>
      </main>
    </>
  );
}

export const getConfig = async () => ({ render: "static" }) as const;
