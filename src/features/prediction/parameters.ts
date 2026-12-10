import type { Inputs } from "@/utils/financial/engine";
export type Field = {
  key: keyof Inputs;
  label: string;
  unit: string;
  min?: number;
  max?: number;
  step?: number;
  hint?: string;
};
export const groups: { title: string; description: string; fields: Field[] }[] =
  [
    {
      title: "Ubicación y demanda",
      description: "Supuestos comerciales, no conversiones del estudio.",
      fields: [
        {
          key: "visitors",
          label: "Visitantes potenciales diarios",
          unit: "personas",
        },
        {
          key: "passers",
          label: "Pasan frente a la isla",
          unit: "personas/día",
        },
        {
          key: "conversion",
          label: "Conversión estimada",
          unit: "%",
          max: 100,
          step: 0.1,
        },
        {
          key: "growth",
          label: "Crecimiento mensual",
          unit: "%",
          min: -99,
          max: 100,
          step: 0.1,
        },
        {
          key: "elasticity",
          label: "Elasticidad asumida por el usuario",
          unit: "coef.",
          min: -5,
          max: 0,
          step: 0.1,
          hint: "0: el precio no modifica la demanda. Un valor negativo introduce un supuesto explícito de sensibilidad.",
        },
      ],
    },
    {
      title: "Configuración comercial",
      description: "Define tu servicio y la capacidad de atención.",
      fields: [
        {
          key: "price",
          label: "Precio por sesión",
          unit: "S/",
          min: 1,
          step: 0.5,
        },
        { key: "duration", label: "Duración de sesión", unit: "min", min: 1 },
        {
          key: "chairs",
          label: "Cantidad de sillones",
          unit: "sillones",
          min: 1,
          max: 100,
        },
        { key: "cleaning", label: "Limpieza entre sesiones", unit: "min" },
        {
          key: "hours",
          label: "Horas de atención",
          unit: "h/día",
          max: 24,
          step: 0.5,
        },
        { key: "days", label: "Días de atención", unit: "días/mes", max: 31 },
        {
          key: "availability",
          label: "Disponibilidad operativa",
          unit: "%",
          max: 100,
        },
      ],
    },
    {
      title: "Inversión inicial",
      description: "Incluye los recursos necesarios para iniciar.",
      fields: [
        { key: "chairCost", label: "Costo unitario de sillón", unit: "S/" },
        { key: "infrastructure", label: "Infraestructura", unit: "S/" },
        { key: "installation", label: "Instalación", unit: "S/" },
        { key: "transport", label: "Transporte", unit: "S/" },
        { key: "permits", label: "Permisos", unit: "S/" },
        { key: "launch", label: "Publicidad inicial", unit: "S/" },
        { key: "deposit", label: "Garantía de alquiler", unit: "S/" },
        { key: "workingCapital", label: "Capital de trabajo", unit: "S/" },
        {
          key: "otherSetup",
          label: "Otros gastos de implementación",
          unit: "S/",
        },
      ],
    },
    {
      title: "Costos operativos",
      description: "Costos mensuales y por sesión.",
      fields: [
        { key: "rent", label: "Alquiler mensual", unit: "S/" },
        { key: "staff", label: "Personal", unit: "S/" },
        { key: "electricity", label: "Electricidad", unit: "S/" },
        { key: "maintenance", label: "Mantenimiento", unit: "S/" },
        { key: "cleaningCost", label: "Limpieza", unit: "S/" },
        { key: "marketing", label: "Publicidad mensual", unit: "S/" },
        {
          key: "commission",
          label: "Comisiones sobre ingresos",
          unit: "%",
          max: 100,
          step: 0.1,
        },
        {
          key: "variable",
          label: "Costo variable por sesión",
          unit: "S/",
          step: 0.1,
        },
        { key: "otherCosts", label: "Otros gastos mensuales", unit: "S/" },
      ],
    },
    {
      title: "Parámetros financieros",
      description:
        "Modelo simplificado. Impuesto sobre utilidad positiva; sin liquidación de activos.",
      fields: [
        {
          key: "tax",
          label: "Impuesto sobre utilidad",
          unit: "%",
          max: 100,
          step: 0.1,
        },
        { key: "depreciation", label: "Depreciación mensual", unit: "S/" },
        { key: "loan", label: "Financiamiento recibido", unit: "S/" },
        {
          key: "interest",
          label: "Interés nominal anual",
          unit: "%",
          step: 0.1,
        },
        {
          key: "loanMonths",
          label: "Plazo del préstamo",
          unit: "meses",
          min: 1,
        },
        {
          key: "discount",
          label: "Tasa de descuento anual efectiva",
          unit: "%",
          step: 0.1,
        },
      ],
    },
  ];
