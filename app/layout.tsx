import type { Metadata } from "next";
import "./globals.css";
import { SiteHeader } from "@/components/site-header";

export const metadata: Metadata = {
  title: "looksmax.cv — Aparência, conhecimento e comunidade",
  description:
    "Uma comunidade para aprender, compartilhar experiências e conversar sobre estética e cuidados pessoais."
};

export default function RootLayout({
  children
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="pt-BR">
      <body className="min-h-screen flex flex-col">
        <SiteHeader />
        <div className="flex-1">{children}</div>
        <footer className="shell border-t border-line py-8 mt-20 text-sm muted flex flex-col gap-2 sm:flex-row sm:justify-between">
          <span>© {new Date().getFullYear()} looksmax.cv</span>
          <span>Conhecimento, cuidado e comunidade.</span>
        </footer>
      </body>
    </html>
  );
}
