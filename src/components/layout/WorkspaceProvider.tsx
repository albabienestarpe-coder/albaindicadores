"use client";
import {
  createContext,
  useContext,
  useState,
  type Dispatch,
  type SetStateAction,
} from "react";
type Workspace = {
  collapsed: boolean;
  setCollapsed: Dispatch<SetStateAction<boolean>>;
  city: string;
  setCity: Dispatch<SetStateAction<string>>;
};
const Context = createContext<Workspace | null>(null);
export function WorkspaceProvider({ children }: { children: React.ReactNode }) {
  const [city, setCity] = useState("");
  const [collapsed, setCollapsed] = useState(false);
  return (
    <Context.Provider value={{ city, setCity, collapsed, setCollapsed }}>
      {children}
    </Context.Provider>
  );
}
export function useWorkspace() {
  const value = useContext(Context);
  if (!value) throw new Error("Falta el proveedor del espacio.");
  return value;
}
