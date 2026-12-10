"use client";
import {
  createContext,
  useContext,
  useState,
  type Dispatch,
  type SetStateAction,
} from "react";
import type { Inputs } from "@/utils/financial/engine";
type Workspace = {
  collapsed: boolean;
  setCollapsed: Dispatch<SetStateAction<boolean>>;
  city: string;
  setCity: Dispatch<SetStateAction<string>>;
  inputs: Record<string, Inputs>;
  setInputs: Dispatch<SetStateAction<Record<string, Inputs>>>;
};
const Context = createContext<Workspace | null>(null);
export function WorkspaceProvider({ children }: { children: React.ReactNode }) {
  const [city, setCity] = useState(""),
    [inputs, setInputs] = useState<Record<string, Inputs>>({});
  const [collapsed, setCollapsed] = useState(false);
  return (
    <Context.Provider
      value={{ city, setCity, inputs, setInputs, collapsed, setCollapsed }}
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
