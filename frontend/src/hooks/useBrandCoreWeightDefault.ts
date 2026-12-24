import { useEffect } from 'react';
import type { SpoolFormData } from '../components/spool-form/types';
import { newSpoolCoreWeight, type RememberedTare } from '../utils/weight';

/**
 * Keeps a new spool's empty weight on its brand's default while the user has
 * not set one: the catalog entry marked for that brand, else `fallback`. While
 * the brand is still the remembered last spool's, that spool's weight is kept.
 */
export function useBrandCoreWeightDefault({
  enabled,
  brand,
  catalog,
  fallback,
  remembered = null,
  setFormData,
}: {
  enabled: boolean;
  brand: string;
  catalog: { id: number; weight: number; brand?: string | null }[];
  fallback: number;
  remembered?: RememberedTare | null;
  setFormData: (update: (prev: SpoolFormData) => SpoolFormData) => void;
}) {
  useEffect(() => {
    if (!enabled) return;
    const next = newSpoolCoreWeight(catalog, brand, fallback, remembered);
    setFormData((prev) =>
      prev.core_weight === next.core_weight && prev.core_weight_catalog_id === next.core_weight_catalog_id
        ? prev
        : { ...prev, ...next },
    );
  }, [enabled, brand, catalog, fallback, remembered, setFormData]);
}
