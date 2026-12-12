import { notFound } from "next/navigation";
import { Dashboard } from "@/components/layout/Dashboard";
import { strategyPages } from "@/config/navigation";
export function generateStaticParams() {
  return strategyPages
    .filter(([s]) => s !== "resumen")
    .map(([section]) => ({ section }));
}
export async function generateMetadata({
  params,
}: {
  params: Promise<{ section: string }>;
}) {
  const { section } = await params;
  return {
    title:
      strategyPages.find(([s]) => s === section)?.[1] ?? "Informe estratégico",
  };
}
export default async function Page({
  params,
}: {
  params: Promise<{ section: string }>;
}) {
  const { section } = await params;
  if (!strategyPages.some(([s]) => s === section)) notFound();
  return <Dashboard module="informe" section={section} />;
}
