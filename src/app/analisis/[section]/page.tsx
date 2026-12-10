import { notFound } from "next/navigation";
import { Dashboard } from "@/components/layout/Dashboard";
import { analysisPages } from "@/config/navigation";
export function generateStaticParams() {
  return analysisPages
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
    title: analysisPages.find(([s]) => s === section)?.[1] ?? "Análisis",
  };
}
export default async function Page({
  params,
}: {
  params: Promise<{ section: string }>;
}) {
  const { section } = await params;
  if (!analysisPages.some(([s]) => s === section)) notFound();
  return <Dashboard module="analisis" section={section} />;
}
