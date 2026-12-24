// Empty-spool weight assumed when a spool has no core weight of its own
// (typical Bambu spool core).
export const DEFAULT_CORE_WEIGHT_G = 250;

/**
 * The empty spool weight a new spool of `brand` starts with: the catalog entry
 * set as that brand's default, else `fallback` with no catalog link.
 */
export function brandCoreWeight(
  catalog: { id: number; weight: number; brand?: string | null }[],
  brand: string | null | undefined,
  fallback: number,
): { core_weight: number; core_weight_catalog_id: number | null } {
  const key = brandKey(brand);
  const entry = key ? catalog.find((e) => brandKey(e.brand) === key) : undefined;
  return entry
    ? { core_weight: entry.weight, core_weight_catalog_id: entry.id }
    : { core_weight: fallback, core_weight_catalog_id: null };
}

/** The empty spool weight of the last spool saved, remembered for the next new one (#3619). */
export interface RememberedTare {
  brand: string;
  core_weight: number;
  core_weight_catalog_id: number | null;
}

const brandKey = (brand: string | null | undefined) => brand?.trim().toLowerCase() ?? '';

/**
 * The empty spool weight a new spool starts with: the remembered last spool's
 * while the brand is still that spool's, else the brand's default. The
 * remembered catalog link is kept only while the entry exists with that weight.
 */
export function newSpoolCoreWeight(
  catalog: { id: number; weight: number; brand?: string | null }[],
  brand: string | null | undefined,
  fallback: number,
  remembered: RememberedTare | null | undefined,
): { core_weight: number; core_weight_catalog_id: number | null } {
  if (!remembered || brandKey(remembered.brand) !== brandKey(brand)) return brandCoreWeight(catalog, brand, fallback);
  const id = remembered.core_weight_catalog_id;
  const entry = id == null ? undefined : catalog.find((e) => e.id === id);
  return {
    core_weight: remembered.core_weight,
    core_weight_catalog_id: entry && entry.weight === remembered.core_weight ? entry.id : null,
  };
}

export function formatWeight(grams: number): string {
  if (grams >= 1_000_000) {
    const tonnes = grams / 1_000_000;
    return `${tonnes % 1 === 0 ? tonnes.toFixed(0) : tonnes.toFixed(1)}t`;
  }
  if (grams >= 1000) {
    const kg = grams / 1000;
    return `${kg % 1 === 0 ? kg.toFixed(0) : kg.toFixed(1)}kg`;
  }
  return `${Math.round(grams)}g`;
}
