import { notFound } from "next/navigation";
import { Dashboard } from "@/components/layout/Dashboard";
import { predictionPages } from "@/config/navigation";
export function generateStaticParams() {
  return predictionPages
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
    title: predictionPages.find(([s]) => s === section)?.[1] ?? "Predicción",
  };
}
export default async function Page({
  params,
}: {
  params: Promise<{ section: string }>;
}) {
  const { section } = await params;
  if (!predictionPages.some(([s]) => s === section)) notFound();
  return <Dashboard module="prediccion" section={section} />;
}
