"use client";
import {
  createContext,
  useContext,
  useState,
  type Dispatch,
  type SetStateAction,
} from "react";
import type { Inputs } from "@/utils/financial/engine";
import type { Draft } from "@/features/prediction/resolver";
import { blankReport, type ReportSettings } from "@/features/strategy/data";
type Workspace = {
  report: ReportSettings;
  setReport: Dispatch<SetStateAction<ReportSettings>>;
  commercialSelection: {
    malls: Record<string, string>;
    modules: Record<string, string>;
  };
  setCommercialSelection: Dispatch<
    SetStateAction<{
      malls: Record<string, string>;
      modules: Record<string, string>;
    }>
  >;
  drafts: Record<string, Draft>;
  setDrafts: Dispatch<SetStateAction<Record<string, Draft>>>;
  collapsed: boolean;
  setCollapsed: Dispatch<SetStateAction<boolean>>;
  city: string;
  setCity: Dispatch<SetStateAction<string>>;
  inputs: Record<string, Inputs>;
  setInputs: Dispatch<SetStateAction<Record<string, Inputs>>>;
};
const Context = createContext<Workspace | null>(null);
export function WorkspaceProvider({ children }: { children: React.ReactNode }) {
  const [report, setReport] = useState<ReportSettings>(blankReport);
  const [city, setCity] = useState(""),
    [inputs, setInputs] = useState<Record<string, Inputs>>({});
  const [collapsed, setCollapsed] = useState(false);
  const [drafts, setDrafts] = useState<Record<string, Draft>>({});
  const [commercialSelection, setCommercialSelection] = useState<{
    malls: Record<string, string>;
    modules: Record<string, string>;
  }>({ malls: {}, modules: {} });
  return (
    <Context.Provider
      value={{
        report,
        setReport,
        city,
        setCity,
        inputs,
        setInputs,
        collapsed,
        setCollapsed,
        drafts,
        setDrafts,
        commercialSelection,
        setCommercialSelection,
      }}
    >
      {children}
    </Context.Provider>
  );
}
export function useWorkspace() {
  const value = useContext(Context);
  if (!value) throw new Error("Falta el proveedor del espacio.");
  return value;
}
