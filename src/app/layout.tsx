import type { Metadata } from "next";
import "@/styles/globals.css";
import { WorkspaceProvider } from "@/components/layout/WorkspaceProvider";
export const metadata: Metadata = {
  title: {
    default: "Alba Bienestar | Inteligencia comercial",
    template: "%s | Alba Bienestar",
  },
  description:
    "Estudio de mercado, preferencias por sede y resultados económicos precalculados de Alba Bienestar.",
  robots: { index: false, follow: false },
  openGraph: {
    title: "Alba Bienestar — Inteligencia comercial",
    description: "Datos claros. Decisiones con propósito.",
    type: "website",
    locale: "es_PE",
  },
  twitter: {
    card: "summary",
    title: "Alba Bienestar",
    description: "Estudio de mercado y resultados por sede.",
  },
};
export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="es" data-scroll-behavior="smooth">
      <body>
        <WorkspaceProvider>{children}</WorkspaceProvider>
      </body>
    </html>
  );
}
