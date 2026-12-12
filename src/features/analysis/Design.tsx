"use client";
import { useState } from "react";
import type { Catalog } from "@/types/data";
import { questions, groupTitles, humanize } from "./data";
import { QuestionChart } from "./QuestionChart";
import { DesignGallery } from "./DesignGallery";
export function Design({ catalog, site }: { catalog: Catalog; site: string }) {
  const all = questions(catalog, site, "preferencias_diseno"),
    [selected, setSelected] = useState("identidad");
  const q = all.find((q) => q.group === selected) ?? all[0];
  if (!q) return <p>No hay alternativas disponibles para esta sede.</p>;
  return (
    <div className="analysis-view">
      <label className="select-field comparison-detail">
        Aspecto del diseño
        <select value={q.group} onChange={(e) => setSelected(e.target.value)}>
          {all.map((q) => (
            <option key={q.group} value={q.group}>
              {groupTitles[q.group] ?? humanize(q.group)}
            </option>
          ))}
        </select>
      </label>
      <div className="design-comparison">
        <QuestionChart catalog={catalog} site={site} q={q} />
        <DesignGallery key={`${site}|${q.group}`} q={q} site={site} />
      </div>
    </div>
  );
}
