export type Cell = string | number | boolean | null;
export type Row = Record<string, Cell>;
export type Dataset = {
  id: string;
  version: string;
  mode: "demo" | "real";
  source: string;
  rows: Row[];
};
export type Catalog = Record<string, Dataset>;
export type Category = { name: string; value: number; count: number };
