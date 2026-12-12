import { expect, type Page } from "@playwright/test";
export async function selectMapSites(
  page: Page,
  sites: string[],
  multiple = true,
) {
  const map = page.getByRole("region", {
    name: "Seleccionar sedes en el mapa del Perú",
    exact: true,
  });
  await expect(map).toBeVisible();
  const showAll = map.getByRole("button", {
    name: "Ver todas las sedes",
    exact: true,
  });
  if (await showAll.isVisible()) await showAll.click();
  if (multiple) {
    await map
      .getByRole("button", { name: "Limpiar selección", exact: true })
      .click();
    for (const site of sites)
      await map.getByRole("checkbox", { name: site, exact: true }).check();
  } else if (sites[0])
    await map.getByRole("radio", { name: sites[0], exact: true }).check();
}
