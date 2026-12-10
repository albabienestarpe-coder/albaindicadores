"use client";
import { useEffect, useState } from "react";
import { loadCatalog, type CatalogScope } from "@/services/csv";
import type { Catalog } from "@/types/data";
const sessionCatalog: Partial<Record<CatalogScope, Promise<Catalog>>> = {};
function getCatalog(scope: CatalogScope) {
  if (!sessionCatalog[scope])
    sessionCatalog[scope] = loadCatalog(scope).catch((error) => {
      delete sessionCatalog[scope];
      throw error;
    });
  return sessionCatalog[scope]!;
}
export function useCatalog(scope: CatalogScope = "all") {
  const [catalog, setCatalog] = useState<Catalog | null>(null);
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    let active = true;
    getCatalog(scope)
      .then((data) => {
        if (active) {
          setCatalog(data);
          setError("");
        }
      })
      .catch((e) => {
        if (active)
          setError(
            e instanceof Error ? e.message : "No pudimos cargar los datos.",
          );
      });
    return () => {
      active = false;
    };
  }, [attempt, scope]);
  return {
    catalog,
    error,
    retry: () => {
      setError("");
      setAttempt((a) => a + 1);
    },
  };
}
